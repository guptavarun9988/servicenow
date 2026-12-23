(function process(request, response) {
    if (!gs.isLoggedIn() || gs.getUserName() === 'guest') {
        response.setStatus(401);
        return;
    }
    var result = new ApiXrayService().explain(String(request.pathParams.sample));
    response.setHeader('Cache-Control', 'no-store');
    if (!result) {
        response.setStatus(404);
        response.setBody({error:'Unknown sample failure'});
        return;
    }
    response.setBody(result);
})(request, response);
