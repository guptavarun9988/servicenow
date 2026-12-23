(function process(request,response){
    if(!gs.hasRole('admin')){response.setStatus(403);return;}
    var scenario=String(request.pathParams.scenario);
    var instance=String(gs.getProperty('instance_name',''));
    if(!/^dev[0-9]+$/.test(instance) || ['missing','corrected'].indexOf(scenario)<0){response.setStatus(400);return;}
    var input={vendorId:'V-2048',company:'Northwind Labs',costCenter:scenario==='corrected'?'CC-410':null};
    var validator=new XrayContract();
    var expected=validator.expected('Vendor Sync',input);
    var ref=gs.generateGUID();
    var path='/api/x_1885084_api_xray/checks/fixture/'+ref;
    var msg=new sn_ws.RESTMessageV2();
    msg.setEndpoint('https://'+instance+'.service-now.com'+path);
    msg.setHttpMethod('POST');
    msg.setHttpTimeout(9000);
    msg.setLogLevel('basic');
    msg.setRequestHeader('Content-Type','application/json');
    msg.setRequestHeader('Accept','application/json');
    msg.setRequestBody(JSON.stringify(input));
    var start=new GlideDateTime().getNumericValue();
    var result=msg.execute();
    var elapsed=new GlideDateTime().getNumericValue()-start;
    var status=result.getStatusCode();
    var parsed=null;
    try {parsed=JSON.parse(result.getBody());}catch(ignored){parsed=null;}
    var body=parsed && parsed.result || null;
    var decision=validator.check(status,body,expected);
    response.setBody({id:ref,path:path,status:status,ms:elapsed,request:input,response:body,expected:expected,decision:decision});
})(request,response);