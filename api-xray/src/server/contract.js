var XrayContract=Class.create();
XrayContract.prototype={
    expected:function(integration,input){
        var rule=new GlideRecordSecure('x_1885084_api_xray_rule');
        if(!rule.get('integration',integration)) throw new Error('Rule unavailable');
        var spec=JSON.parse(rule.getValue('expected_json'));
        if(!spec || typeof spec!=='object' || Array.isArray(spec) || !Object.keys(spec).length) throw new Error('Invalid contract');
        Object.keys(spec).forEach(function(field){
            var v=spec[field];
            if(typeof v==='string' && v.indexOf('$request.')===0){
                var source=v.substring(9);
                if(!Object.prototype.hasOwnProperty.call(input,source) || input[source]==null) throw new Error('Invalid request reference');
                spec[field]=input[source];
            }
            if(!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(field) || ['boolean','string','number'].indexOf(typeof spec[field])<0) throw new Error('Invalid rule field');
        });
        return spec;
    },
    check:function(status,body,expected){
        if(typeof status!=='number' || !isFinite(status) || status<200 || status>=300) return {state:'hard',cause:'HTTP '+status,fix:'Resolve the transport error before evaluating the business outcome.'};
        if(!body || typeof body!=='object' || Array.isArray(body)) return {state:'silent',cause:'Expected a JSON object.',fix:'Check the response format.'};
        var failed=Object.keys(expected).filter(function(k){return body[k]!==expected[k];});
        if(!failed.length) return {state:'healthy'};
        var cc=body.errors && body.errors[0] && body.errors[0].code==='CC_REQUIRED';
        return {state:'silent',fields:failed,cause:cc?'The vendor service rejected the request because a required cost center was missing.':'The response did not contain the expected values.',
          fix:cc?'Add the approved cost center. Check that the vendor does not already exist before resubmitting.':'Compare the response with the required values and check the data types.'};
    },
    type:'XrayContract'
};
