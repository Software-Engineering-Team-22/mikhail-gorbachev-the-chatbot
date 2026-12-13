## Hidden feature: "1984"

Typing exactly `1984` (spaces around it are ignored) in the message box does not send anything. Instead a retro surveillance
camera slides in from the bottom-right corner, looks around for about five seconds and slips away again. The text never reaches
the API or the conversation. It works for guests and signed-in users and can be repeated. Typing it again while the camera is
out is ignored, and with "reduce motion" switched on in the system the camera only fades in and out. Code:
`src/easterEggs/index.js` (the phrase), `src/components/SurveillanceCamera.jsx` and `src/styles/camera.css` (the camera);
the interception is in `Composer.jsx`.
