import assert from 'node:assert/strict';
import {load} from '../vendor/blood-wasm/dist/direct.js';
const session = await load();
function expectError(code, expected) {
  const result = session.evaluate(code);
  assert.equal(result.kind, 'error', result.text);
  assert.ok(result.text.includes(expected), result.text);
  console.log('PASS', expected);
}
expectError('fn change(xs: [i64]) { xs[0] = 9 }','cannot_mutate_immutable_borrow');
assert.equal(session.evaluate('fn take(move xs: Vec<i64>) -> u64 { xs.len() }').kind,'defined');
expectError('{ let values: Vec<i64> = [4, 5]; let n = take(move values); values.len() }','use_after_move');
expectError('fn missing() -> u64 { std.sys.Clock.now() }','service_wiring');
assert.equal(session.evaluate('take([4, 5])').text,'2');
console.log('PASS recovered after errors');
expectError('fn count_late(move guests: Vec<i64>, send: bool) -> u64 { if send { let archived = move guests }; let n = guests.len(); n }','use_after_move');
