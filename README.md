# Focus Gate

[English](README.md) | [简体中文](README.zh-CN.md)

Focus Gate is a Chrome extension for intentional browsing. Before opening websites you choose, it asks you to answer your own questions in order. Only after every answer is correct will the original website open.

It is a small pause between an impulse and a distracting site.

## Features

- Block any website domain you choose
- Create multiple custom questions and answers
- Reorder questions with **Move up** and **Move down**
- Require every question to be answered correctly before access is granted
- Return to the Focus Gate home screen after any incorrect answer
- Match subdomains automatically, so `www.reddit.com` is covered by `reddit.com`

## Install

Focus Gate is currently installed as an unpacked Chrome extension:

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode** in the upper-right corner.
4. Click **Load unpacked**.
5. Select the `focus-gate` project folder.
6. Click the Focus Gate icon in the Chrome toolbar to open Settings.

After changing the extension code, click **Reload** on its card in `chrome://extensions`.

## Use

### Add websites to block

In **Blocked websites**, enter a domain such as:

```text
example.com
news.example.com
```

Do not include `https://` or a page path. Subdomains are included automatically.

### Create your questions

In **Gate questions**, enter a question and its answer. Use **Move up** and **Move down** to set the order in which questions appear.

For example:

| Question | Answer |
| --- | --- |
| What is the most important thing I should do now? | Complete my priority task |
| How long can I take a break after that? | 20 minutes |

Answers are case-insensitive and ignore leading and trailing spaces. Other characters, including Chinese text, must match.

## Your data

Blocked websites, questions, and answers are stored in your Chrome profile with `chrome.storage.sync`; they are not sent to a Focus Gate server. If Chrome Sync is enabled, Chrome may synchronize them between devices using the same Chrome profile.

Switching profiles, clearing extension data, or uninstalling the extension can make those settings unavailable.

## Limitations

Focus Gate is a self-control tool, not an unbreakable access restriction. You can still disable or uninstall it, or access a website with another browser or device.

## Development

This is a Manifest V3 extension with no build step. Edit the HTML, CSS, or JavaScript files and click **Reload** in `chrome://extensions` to test your changes.
