/** The call-back request's checks and the message it becomes. */
import { MAX_CALLBACK_MESSAGE, buildCallbackPayload, isPhoneNumber, validateCallback } from '@/lib/inAppFeedback';


describe('the call-back request', () => {
  it.each(['+44 7700 900123', '(555) 123-4567', '07700900123', '+1.555.123.4567'])('takes %s as a phone number', (n) => {
    expect(isPhoneNumber(n)).toBe(true);
  });

  it.each(['', '12345', 'call me', '+44 7700 900123 ext', '1234567890123456'])('refuses %p', (n) => {
    expect(isPhoneNumber(n)).toBe(false);
  });

  it('needs a number and an email; the message is optional but limited', () => {
    expect(validateCallback({ phone: '07700900123', contactEmail: 'a@b.co', message: '' })).toEqual({});
    expect(validateCallback({ phone: 'x', contactEmail: 'x', message: 'y'.repeat(MAX_CALLBACK_MESSAGE + 1) })).toEqual({
      phone: 'phoneError',
      contactEmail: 'emailError',
      message: 'messageTooLong',
    });
  });

  it('writes the number at the top, and leaves out an empty note', () => {
    expect(buildCallbackPayload({ phone: ' 07700900123 ', contactEmail: ' a@b.co ', message: '  ' }, 'https://x/pay')).toEqual({
      contactEmail: 'a@b.co',
      message: 'CALL-BACK REQUEST\nPlease call: 07700900123',
      pageUrl: 'https://x/pay',
    });
  });
});
