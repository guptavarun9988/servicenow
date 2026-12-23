import { RestApi, ScriptInclude, UiPage } from '@servicenow/sdk/core'
import standalone from '../client/index.html'

UiPage({
    $id: Now.ID['pdi_entry'], endpoint: 'x_1885084_api_xray_inspector.do',
    direct: true, html: standalone, description: 'Standalone Lux components for PDIs missing the hosted Lux loader',
})

ScriptInclude({
    $id: Now.ID['diagnostics'],
    name: 'ApiXrayService',
    script: Now.include('../server/api-xray-service.js'),
})

RestApi({
    $id: Now.ID['api'],
    name: 'API X-Ray',
    serviceId: 'xray',
    routes: [{
        $id: Now.ID['explain'],
        name: 'Explain a synthetic failure',
        path: '/explain/{sample}',
        method: 'GET',
        authentication: true,
        authorization: true,
        script: Now.include('../server/explain.js'),
    }],
})
