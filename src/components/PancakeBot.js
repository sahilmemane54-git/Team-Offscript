/**
 * PancakeBot.js — Passive-Aggressive Gen Z Chatbot
 * - Floating chat bubble in the bottom right that keeps opening on its own.
 * - Unhelpful, sarcastic Gen Z replies.
 * - Randomly types "..." for 10 seconds and then sends "nvm".
 * - Closing it spawns a brand-new identical bubble with unread badge "1".
 */

import { CHATBOT_REPLIES } from '../data/trollData.js';
import { store } from '../state/chaosState.js';
import { escapeHtml, pick } from '../utils/dom.js';
import { chaosAudio } from '../utils/audio.js';

export function mountPancakeBot(overlayRoot) {
  let isOpen = false;
  let hasUnread = true;
  let isTyping = false;
  let autoOpenTimer = null;
  let typingTimer = null;
  let bubbleEl = null;
  let windowEl = null;

  const messages = [
    { from: 'bot', text: 'hey bestie 👋 I’m Pancake Bot. Have you tried clicking harder?' },
  ];

  function renderBubble() {
    if (bubbleEl) bubbleEl.remove();
    if (store.state.surrenderMode) return;

    bubbleEl = document.createElement('button');
    bubbleEl.type = 'button';
    bubbleEl.className = 'bot-bubble';
    bubbleEl.setAttribute('aria-label', 'Open Pancake Bot');
    bubbleEl.innerHTML = `
      🥞
      ${hasUnread ? '<span class="bot-badge">1</span>' : ''}
    `;
    bubbleEl.addEventListener('click', () => {
      openChat();
    });
    overlayRoot.appendChild(bubbleEl);
  }

  function renderWindow() {
    if (windowEl) windowEl.remove();
    if (!isOpen || store.state.surrenderMode) return;

    windowEl = document.createElement('div');
    windowEl.className = 'bot-window';
    windowEl.innerHTML = `
      <div class="bot-head">
        <span>🥞 Pancake Bot (Unhelpful AI)</span>
        <button type="button" class="bot-close" aria-label="Close chat">×</button>
      </div>
      <div class="bot-messages">
        ${messages
          .map(
            (m) =>
              `<div class="bot-msg ${m.from}">${escapeHtml(m.text)}</div>`
          )
          .join('')}
        ${isTyping ? `<div class="bot-msg bot"><em>typing…</em></div>` : ''}
      </div>
      <form class="bot-form">
        <input class="bot-input" type="text" placeholder="Ask for help (bad idea)…" />
        <button class="bot-send" type="submit">Send</button>
      </form>
    `;

    const msgContainer = windowEl.querySelector('.bot-messages');
    msgContainer.scrollTop = msgContainer.scrollHeight;

    // Closing spawns a fresh identical bubble with notification badge "1"!
    windowEl.querySelector('.bot-close').addEventListener('click', () => {
      isOpen = false;
      hasUnread = true;
      windowEl.remove();
      windowEl = null;
      renderBubble();
      store.recordPopupSurvived();
      store.toast('You closed Pancake Bot. It emotionally respawned with 1 unread.', 'info');
      chaosAudio.playPop();
      scheduleAutoOpen(17000);
    });

    windowEl.querySelector('.bot-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = windowEl.querySelector('.bot-input');
      const text = input.value.trim();
      if (!text) return;

      messages.push({ from: 'user', text });
      input.value = '';
      isTyping = true;
      renderWindow();

      clearTimeout(typingTimer);

      // 45% chance to type "..." for a dramatic 10 seconds and then say "nvm"!
      if (Math.random() < 0.45) {
        typingTimer = setTimeout(() => {
          isTyping = false;
          messages.push({ from: 'bot', text: 'nvm' });
          chaosAudio.playDing();
          renderWindow();
        }, 10000);
      } else {
        typingTimer = setTimeout(() => {
          isTyping = false;
          messages.push({ from: 'bot', text: pick(CHATBOT_REPLIES) });
          chaosAudio.playPop();
          renderWindow();
        }, 1400);
      }
    });

    overlayRoot.appendChild(windowEl);
  }

  function openChat() {
    if (store.state.surrenderMode) return;
    isOpen = true;
    hasUnread = false;
    renderBubble();
    renderWindow();
    chaosAudio.playPop();
  }

  function scheduleAutoOpen(ms = 14000) {
    clearTimeout(autoOpenTimer);
    autoOpenTimer = setTimeout(() => {
      if (!isOpen && store.state.stage >= 2 && !store.state.surrenderMode) {
        openChat();
      } else {
        scheduleAutoOpen(8000);
      }
    }, ms);
  }

  store.subscribe((s, reason) => {
    if (s.surrenderMode) {
      clearTimeout(autoOpenTimer);
      clearTimeout(typingTimer);
      bubbleEl?.remove();
      windowEl?.remove();
      bubbleEl = null;
      windowEl = null;
      isOpen = false;
      return;
    }
    if (reason === 'stage' && s.stage === 2) {
      renderBubble();
      scheduleAutoOpen(6000);
    }
    if (reason === 'reset') {
      clearTimeout(autoOpenTimer);
      clearTimeout(typingTimer);
      messages.splice(1);
      isOpen = false;
      hasUnread = true;
      isTyping = false;
      bubbleEl?.remove();
      windowEl?.remove();
      bubbleEl = null;
      windowEl = null;
    }
  });
}
