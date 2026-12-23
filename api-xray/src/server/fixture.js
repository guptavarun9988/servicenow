// Isolated stateless fixture. No records, echoes, integrations or credentials.
(function process(request,response){
    var input=request.body.data || {};
    if(input.vendorId!=='V-2048'){response.setStatus(400);return;}
    response.setStatus(200);
    response.setBody(input.costCenter==='CC-410' ?
        {accepted:true,vendorId:'V-2048'} :
        {accepted:false,errors:[{field:'costCenter',code:'CC_REQUIRED'}]});
})(request,response);