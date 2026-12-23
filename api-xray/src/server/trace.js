(function process(request,response){
    if(!gs.hasRole('admin')){response.setStatus(403);return;}
    var ref=String(request.pathParams.reference);
    if(!/^[a-f0-9]{32}$/.test(ref)){response.setStatus(400);return;}
    var log=new GlideRecordSecure('sys_outbound_http_log');
    log.addQuery('path','/api/x_1885084_api_xray/checks/fixture/'+ref);
    log.addQuery('hostname',gs.getProperty('instance_name')+'.service-now.com');
    log.setLimit(1);
    log.query();
    response.setBody(log.next() && log.canRead()?{matched:true,status:log.getValue('response_status'),time:log.getValue('sys_created_on'),duration:log.getValue('response_time')}:{matched:false});
})(request,response);