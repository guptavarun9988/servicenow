// The examples use reserved .invalid hostnames and fictitious identifiers only.
const examples = [
  ['sap', 'SAP Vendor Sync', 'SAP', '2 min', 284, 200, '/vendors',
    {vendorId:'V-2048', company:'Northwind Labs', costCenter:null},
    {accepted:false, errors:[{field:'costCenter', code:'CC_REQUIRED'}]},
    {accepted:true, vendorId:'V-2048'}, {costCenter:'CC-410'}],
  ['workday', 'Workday Employee Webhook', 'WD', '8 min', 147, 200, '/workers/search',
    {workerId:'W-1024', effective:'today'}, {workers:[]},
    {workers:[{id:'W-1024'}]}, {effective:'start_date'}],
  ['jira', 'Jira Ticket Bridge', 'JR', '16 min', 412, 200, '/issues',
    {project:'OPS', summary:'Replace dock'}, {key:'OPS-142', created:true},
    {key:'OPS-142', created:true}],
  ['okta', 'Okta Provisioning', 'OK', '33 min', 93, 403, '/groups/members',
    {group:'Field Ops', user:'u-718'}, {error:'insufficient_scope'},
    {assigned:true, group:'Field Ops'}],
  ['slack', 'Slack Alert Dispatch', 'SL', '49 min', 122, 200, '/chat/post',
    {channel:'integration-ops', text:'Billing export complete'}, {ok:true, messageId:'M847'},
    {ok:true, messageId:'M847'}],
  ['snow', 'Snowflake Billing Export', 'SF', '1 hr', 850, 200, '/exports/billing',
    {batch:'B-350', rows:42}, {status:'complete', rowsWritten:'42'},
    {status:'complete', rowsWritten:42}],
  ['ups', 'Carrier Label Service', 'LS', '3 hr', 3080, 503, '/labels',
    {shipment:'S-315', format:'pdf'}, {error:'unavailable', retryAfterSeconds:60},
    {labelId:'L-350'}],
  ['stock', 'Inventory Reservation', 'IN', '7 hr', 321, 200, '/reservations',
    {item:'DOCK-7', quantity:2}, {reserved:2, confirmed:true},
    {reserved:2, confirmed:true}]
];

export function sampleCalls() {
  return examples.map(([id,name,mark,age,ms,status,path,request,response,expected,patch]) =>
    ({id,name,mark,age,ms,status,path,request,response,expected,patch,attempt:1}));
}

// Compare a required subset of the response, including types and business invariants.
// Extra keys are allowed. Arrays model a required first result, not an exact length.
export function differences(expected, actual, path = '$') {
  if (expected === actual) return [];
  if (Array.isArray(expected) && Array.isArray(actual) && actual.length) {
    return differences(expected[0], actual[0], path + '[0]');
  }
  if (expected && actual && typeof expected === 'object' && typeof actual === 'object'
      && !Array.isArray(expected) && !Array.isArray(actual)) {
    return Object.keys(expected).flatMap(k => differences(expected[k], actual[k], path + '.' + k));
  }
  return [{path, expected, actual: actual === undefined ? '(missing)' : actual}];
}
export function health(call) {
  if (call.status < 200 || call.status >= 300) return 'hard';
  return differences(call.expected, call.response).length ? 'silent' : 'healthy';
}
export function retry(call) {
  if (health(call) === 'healthy') return call;
  return {...call, status:200, response:call.expected, request:{...call.request,...call.patch},
    attempt:call.attempt+1, age:'now', ms:196};
}
export const pretty = value => JSON.stringify(value, null, 2);
export function curl(call) {
  const body = JSON.stringify(call.request).replaceAll("'", "'\\''");
  return `curl -X POST 'https://${call.id}.example.invalid${call.path}' -H 'Content-Type: application/json' --data '${body}'`;
}
export function counts(calls) {
  const result = {all:calls.length,healthy:0,silent:0,hard:0};
  for (const call of calls) result[health(call)]++;
  return result;
}
