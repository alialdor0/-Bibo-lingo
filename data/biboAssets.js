// صور بيبو وأصواته للحالات السبع. هذا الملف في data/ (لا في assets/) ليفحصه check-imports
// فيتأكد قبل البناء أن كل ملف موجود.
export const BIBO_STATES = ['welcome', 'celebrate', 'attention', 'encourage', 'sleep', 'thinking', 'idea'];

export const BIBO_IMAGES = {
  welcome: require('../assets/bibo/welcome.png'),
  celebrate: require('../assets/bibo/celebrate.png'),
  attention: require('../assets/bibo/attention.png'),
  encourage: require('../assets/bibo/encourage.png'),
  sleep: require('../assets/bibo/sleep.png'),
  thinking: require('../assets/bibo/thinking.png'),
  idea: require('../assets/bibo/idea.png'),
};

export const BIBO_SOUNDS = {
  welcome: require('../assets/bibo/sounds/welcome.mp3'),
  celebrate: require('../assets/bibo/sounds/celebrate.mp3'),
  attention: require('../assets/bibo/sounds/attention.mp3'),
  encourage: require('../assets/bibo/sounds/encourage.mp3'),
  sleep: require('../assets/bibo/sounds/sleep.mp3'),
  thinking: require('../assets/bibo/sounds/thinking.mp3'),
  idea: require('../assets/bibo/sounds/idea.mp3'),
};
