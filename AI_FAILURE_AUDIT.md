# AI failure audit

Tracks actual implementation defects only. Environment limitations and unavailable external checks are not passing results. Each defect entry records prompt, broken code, cause, corrected diff and verification. No application defect observed at initialization; entries are added when discovered.

## HW1 optional telemetry validation

Prompt: implement numeric telemetry while displaying missing data as unavailable. Broken snippet: `const optionalNumber = {type:Number,validate:finite,default:null}` with `Number.isFinite` rejected its own null defaults. Root cause: required-number validator reused for optional measurements. Exact correction: `validate:finite` → `validate:{validator:v=>v===null||Number.isFinite(v),message:'Must be finite or unavailable'}` on optionalNumber only. Initial replica-set integration run failed four tests before any endorsement was executed; regression now validates an ordinary reel with absent telemetry. Verification rerun recorded below when completed.
Verification: replica-set integration plus schema regression: 5/5 passed (MongoDB 7.0.14, isolated lab05_test database).
