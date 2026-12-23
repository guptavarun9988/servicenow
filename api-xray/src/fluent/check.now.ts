import {Acl,Table,StringColumn,Record,RestApi,ScriptInclude} from '@servicenow/sdk/core'

export const x_1885084_api_xray_rule=Table({
 name:'x_1885084_api_xray_rule',label:'API X-Ray validation rule',
 accessibleFrom:'package_private',allowWebServiceAccess:false,
 createAccessControls:true,userRole:'admin',
 schema:{
  integration:StringColumn({mandatory:true,maxLength:60,display:true}),
  expected_json:StringColumn({label:'Required JSON fields',mandatory:true,maxLength:2000})
 },
 index:[{element:'integration',unique:true}]
})
Record({
 $id:Now.ID['vendor_contract'],table:'x_1885084_api_xray_rule',
 $meta:{installMethod:'first install'},
 data:{integration:'Vendor Sync',expected_json:'{"accepted":true,"vendorId":"$request.vendorId"}'}
})
ScriptInclude({$id:Now.ID['validator'],name:'XrayContract',script:Now.include('../server/contract.js')})
RestApi({
 $id:Now.ID['checks'],name:'API X-Ray validation',serviceId:'checks',
 routes:[
  {$id:Now.ID['probe'],name:'Run fixed vendor probe',path:'/vendor/{scenario}',method:'POST',authentication:true,authorization:true,script:Now.include('../server/probe.js')},
  {$id:Now.ID['trace'],name:'Check probe log metadata',path:'/trace/{reference}',method:'GET',authentication:true,authorization:true,script:Now.include('../server/trace.js')},
  {$id:Now.ID['fixture'],name:'Static vendor contract fixture',path:'/fixture/{reference}',method:'POST',authentication:false,authorization:false,script:Now.include('../server/fixture.js')}
 ]
})
Acl({$id:Now.ID['rule_read'],type:'record',table:'x_1885084_api_xray_rule',operation:'read',adminOverrides:true,script:"answer = gs.hasRole('admin');"})

Acl({$id:Now.ID['rule_create'],type:'record',table:'x_1885084_api_xray_rule',operation:'create',adminOverrides:true,script:"answer = gs.hasRole('admin');"})

Acl({$id:Now.ID['rule_write'],type:'record',table:'x_1885084_api_xray_rule',operation:'write',adminOverrides:true,script:"answer = gs.hasRole('admin');"})

Acl({$id:Now.ID['rule_delete'],type:'record',table:'x_1885084_api_xray_rule',operation:'delete',adminOverrides:true,script:"answer = gs.hasRole('admin');"})
