/* Homepage timeline animation: the storyboard (scene: agents/scene-home.js, player: anim/player.js).
   Problem, then fix: four systems, each with its own clock, and one thing happens on each. Which came first? Their clocks
   get it wrong. Then one line they all fall in beside, and the same four things land on it in their true order.
   The same format as the agent animations: every step has its name (shown as "01 / NAME" beside the caption, and as a mark
   on the progress ruler) and its line. The lines are Jeff's three sentences, word for word (12-15 feedback): a sentence
   stays up across the steps it covers, and the last one is the closing card, as in the agent animations. */
(function () {
  var S1 = 'Every financial transaction, legal agreement, AI interaction, and autonomous decision depends on time, yet the internet runs on clocks nobody can verify.';
  var S2 = 'Clockchain is a decentralized, cryptographically-verifiable time standard, anchored to an immutable ledger every second.';
  var S3 = 'Clockchain: The verifiable time layer for the digital world.';
  window.CC_HOME_STORY = {
    chapters: [{ id: 'timeline', n: '01', label: 'How Clockchain works', status: '' }],
    steps: [
      { id: 'clocks',   ch: 0,  title: 'Their own clocks',  dur: 6.2, lines: [S1] },   /* four systems arrive, each running its own way, and one thing happens on each; one clock turns red */
      { id: 'question', ch: 0,  title: 'Which came first?', dur: 3.7, lines: [S1] },   /* by their own clocks the order comes out wrong */
      { id: 'line',     ch: 0,  title: 'One clock',         dur: 7.2, lines: [S2] },   /* the Clockchain line comes through the middle, says what it is, everyone falls in beside it, and the four land on it in order and are sealed */
      { id: 'log',      ch: 0,  title: 'Every second',      dur: 4.6, lines: [S2] },   /* the camera lets go and follows the line to the present; every system logs onto it */
      { id: 'world',    ch: 0,  title: 'Every system',      dur: 5.4, lines: [S2] },   /* the camera swings in behind the line, more systems join, by name, and all of them log */
      { id: 'end',      ch: -1, dur: 4.2, lines: [S3] },                                          /* the whole record, still running */
      { id: 'logo',     ch: -1, dur: 6.3, lines: [S3] }                                           /* the camera pushes on, the Clockchain logo comes up over the lines; then the lines leave one by one, the logo with the last, and it loops */
    ],
    stillAt: 16.6   /* the moment shown to visitors who have turned motion off: the clocks agree, and the four events are in order on the line, sealed */
  };
})();
