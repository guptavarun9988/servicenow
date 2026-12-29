import { UiPage } from '@servicenow/sdk/core'
import page from '../client/index.html'

UiPage({
    $id: Now.ID['kde'],
    endpoint: 'x_1885084_kde_review.do',
    direct: true,
    html: page,
    description: 'Knowledge Dead Ends ??? standalone host for the Lux kde page',
})
import { Acl } from '@servicenow/sdk/core'
Acl({
 $id: Now.ID['review_access'],
 type: 'ui_page',
 name: 'x_1885084_kde_review',
 operation: 'read',
 adminOverrides: true,
 script: 'answer = gs.hasRole("admin");'
})
