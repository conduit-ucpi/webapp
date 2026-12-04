#!/bin/sh
# Are the webapp's ABI copies the same contracts the contracts repo compiles?
#
# The webapp calls the escrow, its factory and the offer vault, and decodes their answers,
# events and refusals, with the JSON under packages/whitelabel-sdk/src/lib/abi. Those are COPIES
# of the files at the root of conduit-ucpi/contracts, whose CI regenerates them from the
# compiled bytecode and fails when they drift. This script is the other half: it fails when OUR
# copy drifts from THEIRS. chainservice has the same script for its own copies
# (chainservice/scripts/check-abi-sync.sh); the two differ only in where the copies live.
#
# What is compared is the set of signatures: every function's name, input types and output
# types, every event's name, types and indexed flags, every error. Not the bytes of the file.
# Formatting, ordering and parameter names are free to differ; a selector or topic hash is not.
#
# WHY THIS MATTERS. A function whose arguments change gets a new selector, and a call made with
# the old one reverts. A return value whose shape changes is worse: it still decodes, into the
# wrong fields, with no error at all.
#
# Usage:
#   scripts/check-abi-sync.sh                 # against conduit-ucpi/contracts on GitHub
#   CONTRACTS_REF=my-branch scripts/check-abi-sync.sh      # against a specific ref there
#   CONTRACTS_DIR=../contracts scripts/check-abi-sync.sh   # against a local checkout
#
# Which ref, when none is given: a contracts branch with the SAME NAME as the branch this
# is running on, if one exists, otherwise main. A contracts change and the webapp change that
# consumes it travel on same-named branches, and each must be checkable before either is
# merged; once the contracts branch lands on main, main is what matches anyway.
set -eu
cd "$(dirname "$0")/.."

names="EscrowContract EscrowContractFactory OfferVault OfferVaultFactory"
raw="https://raw.githubusercontent.com/conduit-ucpi/contracts"

if [ -n "${CONTRACTS_REF:-}" ]; then
  ref="$CONTRACTS_REF"
else
  ref="main"
  branch="${GITHUB_HEAD_REF:-${GITHUB_REF_NAME:-$(git rev-parse --abbrev-ref HEAD 2>/dev/null || true)}}"
  # A release is built from a TAG, and a tag's name is not a branch. Its own branch is the one
  # whose head is the tagged commit (a release is tagged on its branch's head); a commit at no
  # branch head is checked against main.
  if [ "${GITHUB_REF_TYPE:-}" = "tag" ]; then
    sha="${GITHUB_SHA:-$(git rev-parse HEAD)}"
    branch="$(git ls-remote --heads origin 2>/dev/null \
      | awk -v sha="$sha" '$1 == sha { sub("refs/heads/", "", $2); print $2 }' \
      | grep -vx main | head -1 || true)"
  fi
  if [ -n "$branch" ] && [ "$branch" != "main" ] && [ -z "${CONTRACTS_DIR:-}" ] \
     && curl -fsSL -o /dev/null "$raw/$branch/EscrowContract.abi.json" 2>/dev/null; then
    ref="$branch"
  fi
fi
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

for name in $names; do
  if [ -n "${CONTRACTS_DIR:-}" ]; then
    cp "$CONTRACTS_DIR/$name.abi.json" "$tmp/$name.abi.json"
  else
    curl -fsSL "$raw/$ref/$name.abi.json" -o "$tmp/$name.abi.json"
  fi
done

[ -n "${CONTRACTS_DIR:-}" ] && echo "comparing against local checkout $CONTRACTS_DIR" || echo "comparing against conduit-ucpi/contracts@$ref"
python3 - "$tmp" $names <<'PY'
import json, sys
ref_dir, names = sys.argv[1], sys.argv[2:]

def load(path):
    data = json.load(open(path))
    return data["abi"] if isinstance(data, dict) else data

def signature(entry):
    kind = entry.get("type")
    ins = tuple((i["type"], bool(i.get("indexed", False))) for i in entry.get("inputs", []))
    outs = tuple(o["type"] for o in entry.get("outputs", []))
    mut = entry.get("stateMutability", "") if kind == "function" else ""
    return (kind, entry.get("name", ""), ins, outs, mut)

def render(sig):
    kind, name, ins, outs, mut = sig
    args = ", ".join(t + (" indexed" if idx else "") for t, idx in ins)
    ret = (" returns (" + ", ".join(outs) + ")") if outs else ""
    return f"{kind} {name}({args}){ret}" + (f" [{mut}]" if mut else "")

failed = False
for name in names:
    theirs = {signature(e) for e in load(f"{ref_dir}/{name}.abi.json")}
    ours = {signature(e) for e in load(f"packages/whitelabel-sdk/src/lib/abi/{name}.abi.json")}
    if theirs == ours:
        print(f"ok   {name}: {len(ours)} signatures match the contracts repo")
        continue
    failed = True
    print(f"FAIL {name}: our ABI copy differs from the contracts repo")
    for sig in sorted(theirs - ours, key=render):
        print(f"       contracts has, we lack:   {render(sig)}")
    for sig in sorted(ours - theirs, key=render):
        print(f"       we have, contracts lacks: {render(sig)}")

if failed:
    print()
    print("Copy the changed files from the contracts repo root into packages/whitelabel-sdk/src/lib/abi/,")
    print("then check every place the webapp calls or decodes the changed functions, events or errors.")
    sys.exit(1)
PY
