var ApiXrayService = Class.create();
ApiXrayService.prototype = {
    explain: function (id) {
        // Only synthetic IDs cross this boundary. Never forward log bodies, headers or credentials.
        var reasons = {
            sap: ['High', 'Vendor creation blocked', 'SAP received the request but rejected the vendor. The costCenter field is null and SAP returned CC_REQUIRED.', 'Map the finance cost center before sending the request. Require accepted = true and a vendor ID before marking the sync complete.'],
            workday: ['High', 'New starter missing', 'The lookup returned an empty workers array. There is no employee to provision for the effective date.', 'Verify the worker ID and start date. Query on the start date and check the first worker ID before creating access.'],
            snow: ['Medium', 'Reconciliation paused', 'The export returned "42" as text. The billing contract requires an integer. A successful export and a valid receipt are separate checks.', 'Return an integer from the adapter. Verify the type and row count against the source batch before closing it.'],
            okta: ['High', 'Access not granted', 'Okta rejected the group assignment with HTTP 403. The integration lacks the required scope.', 'Review the client grant and group policy with the identity owner. Confirm membership before retrying.'],
            ups: ['Medium', 'Shipment waiting', 'The label service is temporarily unavailable. A 503 does not establish whether a label was already created.', 'Wait 60 seconds, check for an existing label by shipment ID and reuse the same idempotency key on retry.']
        };
        if (!Object.prototype.hasOwnProperty.call(reasons, id)) return null;
        var entry = reasons[id];
        // Optional integration boundary. A future sn_ws.RESTMessageV2 adapter must use
        // an approved named REST message and credential alias, never a caller-supplied URL.
        // A configured endpoint alone must never switch this demonstration to live traffic.
        var endpoint = gs.getProperty('x_apixray.llm_endpoint', '');
        return {mode:'mock', adapterConfigured:!!endpoint, severity:entry[0], impact:entry[1],
            cause:entry[2], fix:entry[3]};
    },

    // Explicit opt-in from a privileged server caller only. No public log endpoint.
    readStatus: function (id) {
        if (!gs.hasRole('admin') || !/^[a-f0-9]{32}$/.test(String(id))) return null;
        try {
            var record = new GlideRecordSecure('sys_outbound_http_log');
            if (!record.isValid() || !record.isValidField('response_status') ||
                !record.get(String(id)) || !record.canRead() ||
                !record.getElement('response_status').canRead()) return null;
            var code = String(record.getValue('response_status'));
            return /^[1-5][0-9]{2}$/.test(code) ? {status:Number(code)} : null;
        } catch (ignored) {
            // Cross-scope restrictions or missing table access must fail closed.
            return null;
        }
    },
    type: 'ApiXrayService'
};
