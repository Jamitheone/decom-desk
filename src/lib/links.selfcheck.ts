import assert from 'node:assert/strict';
import { mailLink, smsLink, telLink } from './links';
assert.equal(telLink('(555) 010-0001'), 'tel:5550100001');
assert.equal(telLink('+1 555 010 0002'), 'tel:+15550100002');
assert.equal(smsLink('+15550100001'), 'sms:+15550100001');
assert.equal(smsLink('5550100001', 'hi there'), 'sms:5550100001?body=hi%20there');
assert.equal(mailLink(' a@example.com '), 'mailto:a@example.com');
assert.equal(mailLink('a@example.com', 'Re: job'), 'mailto:a@example.com?subject=Re%3A%20job');
console.log('links selfcheck ok');
