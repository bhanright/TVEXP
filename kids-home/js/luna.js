/*
 * Minimal bridge to webOS system services (Luna), without LG's webOSTV.js.
 * webOSTV.js wraps the same PalmServiceBridge object that webOS injects into
 * web apps. Outside a TV (a desktop browser), isTV() is false and launches are
 * simulated so the dashboard can be tested anywhere.
 */
(function () {
  'use strict';

  var pending = []; // keep bridges referenced until they answer, or they may be garbage collected

  function isTV() {
    return typeof window.PalmServiceBridge !== 'undefined';
  }

  function call(uri, params, callback) {
    if (!isTV()) {
      callback({ returnValue: false, simulated: true, errorText: 'Not running on a webOS TV' });
      return;
    }
    var bridge = new window.PalmServiceBridge();
    pending.push(bridge);
    bridge.onservicecallback = function (message) {
      pending.splice(pending.indexOf(bridge), 1);
      var result;
      try {
        result = JSON.parse(message);
      } catch (e) {
        result = { returnValue: false, errorText: 'Bad response: ' + message };
      }
      callback(result);
    };
    bridge.call(uri, JSON.stringify(params || {}));
  }

  function launchApp(appId, params, callback) {
    var body = { id: appId };
    if (params) body.params = params;
    call('luna://com.webos.applicationManager/launch', body, callback);
  }

  window.Luna = { isTV: isTV, call: call, launchApp: launchApp };
})();
