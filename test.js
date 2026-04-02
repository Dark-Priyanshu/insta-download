require('ts-node').register({ transpileOnly: true });
const { getInstagramMedia } = require('./app/actions');

async function testAction(url) {
  console.log('Testing getInstagramMedia (Audio Fix) with:', url);
  try {
    const result = await getInstagramMedia(url);
    if (result.success) {
      console.log('Success!');
      console.log('Type:', result.type);
      console.log('URL Snippet:', result.url ? (result.url.substring(0, 100) + '...') : 'NULL');
    } else {
      console.log('Failed:', result.error);
    }
  } catch (error) {
    console.error('Error in test script:', error);
  }
}

// Test with a public post
testAction('https://www.instagram.com/reels/DRYsYtFAUox/');
