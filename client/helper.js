/* global document, window */

const handleError = (message) => {
  const errorMessage = document.querySelector('#errorMessage');
  const messageBox = document.querySelector('#bankMessage');

  errorMessage.textContent = message;
  messageBox.classList.remove('hidden');
};

const sendPost = async (url, data, handler) => {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  document.getElementById('bankMessage').classList.add('hidden');

  if (result.redirect) {
    window.location = result.redirect;
  }

  if (result.error) {
    handleError(result.error);
  }

  if (handler) {
    handler(result);
  }
};

const hideError = () => {
  document.getElementById('bankMessage').classList.add('hidden');
};

module.exports = {
  handleError,
  sendPost,
  hideError,
};