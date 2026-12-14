---
title: 'BYINTEK U4 1080p: how to remove ads, debloat the projector and replace the launcher'
description: 'A tested guide to cleaning up the BYINTEK Love U4 1080p projector: remove Zeasn ads, disable factory apps, replace the launcher and keep autofocus, HDMI and AirPlay.'
pubDate: 2026-12-13
updatedDate: 2026-12-13
lang: en
translationKey: 'byintek-u4-debloat'
tags: ['BYINTEK U4', 'projector', 'Android', 'debloat', 'CleanYourTV', 'ADB']
heroImage: '/images/byintek-u4-launcher-cleanyourtv.jpg'
heroAlt: 'Home screen of the BYINTEK U4 1080p projector after debloating, with the CleanYourTV launcher in Portuguese, no Zeasn ads, and shortcuts for Settings, USB, AirPlay and HDMI inputs'
faq:
  - question: 'Is it worth debloating the BYINTEK U4?'
    answer: 'If the home screen ads and factory apps bother you, yes. The projector is still an Android 9 device with 1 GB of RAM, so it does not become a fast machine, but the home screen gets clean, the system language and clock are fixed, and it stops feeling like the device is trying to sell you something every time you turn it on.'
  - question: 'Will I lose autofocus or keystone correction?'
    answer: 'No, as long as you do not touch the BYINTEK apps responsible for them. Autofocus, keystone correction and the HDMI input picker live inside the BYINTEK Settings app, which this guide leaves untouched.'
  - question: 'Is the process reversible?'
    answer: 'Yes. Nothing is uninstalled: apps are only disabled and come back with a single command. The stock launcher can also become the home screen again. The project repository includes a revert script that undoes everything.'
  - question: 'Does this work on the 720p version of the BYINTEK U4?'
    answer: 'It was not tested. This guide was made and tested on the 1080p version, Skyworth RG_HS352 board. The 720p version may have a different board and firmware, so do not apply these steps to it without checking first.'
  - question: 'Do I need root to clean up the projector?'
    answer: 'The tested firmware already unlocks temporary root over ADB, without flashing anything permanent onto the device. It is mainly used to hide the ad service, which restarts on its own when merely disabled. Root lasts until the projector reboots.'
---

The **BYINTEK U4 1080p** is a cheap, popular projector in Brazil, but the factory experience leaves a lot to be desired: the Zeasn home screen serves ads, the system language and time zone can be wrong, and there is a pile of preinstalled apps nobody asked for, including a Russian app store and a Chinese keyboard. The good news is that it runs Android 9, so all of this can be cleaned up with commands, without opening the unit and without flashing anything permanent onto it.

In this guide I walk through the full process I ran on my own projector: enabling the hidden ADB, backing everything up, **removing the Zeasn ads**, disabling 21 factory apps, replacing the stock launcher with a clean, lightweight one, and fixing the system language, keyboard and clock. Autofocus, keystone correction, HDMI, USB and AirPlay keep working, because the apps responsible for them are not touched. And nothing is uninstalled, so everything goes back to stock in minutes if you change your mind.

All the scripts, the full package list and the launcher configuration are in the public repository [byintek-u4-debloat](https://github.com/alvsconcelos/byintek-u4-debloat), with instructions in Portuguese and English, including a runbook an AI assistant can execute on your local network.

> **No warranty whatsoever, do it at your own risk.** This guide documents what worked on one specific unit, with one specific firmware. Budget projectors change boards and firmware without notice. I did this on my own projector and it worked for me, but every unit is different: if you decide to do it on yours, think it through first, back everything up, and good luck.

## The tested unit

| Item | Value |
| --- | --- |
| Model | BYINTEK Love U4 **1080p** (there is a 720p version, untested) |
| Board | Skyworth **RG_HS352**, HiSilicon **Hi3751V350** |
| System | Android 9 (SDK 28), 1 GB of RAM |
| Firmware | 1.01.08, `userdebug` build, with temporary root unlocked |
| Stock launcher | Zeasn, with an ad service |

Check yours before going any further: temporary root depends on the firmware being a `userdebug` build. On a regular firmware, parts of this guide do not apply.

## Step 1: enable the hidden ADB on the BYINTEK U4

Android Developer options are blocked on this firmware; the screen closes when you open it. ADB is hidden inside the BYINTEK Settings app, the full-screen list of categories. Careful: it is not the SETTINGS tab of the launcher, with the USB, CORRECTION, OPTIONS and HDMI tiles. The sequence does nothing there. Go in through the SETTINGS tile, the one with the gear.

1. Open the **BYINTEK Settings** app.
2. On the remote, press **Menu, Menu** very slowly, one at a time, because fast presses do not register. Then press **Up, Up, Down, Down, Left, Left, Right, Right**. Menu is the ≡ key, to the right of Home.
3. A toast confirms the sequence was recognized, and a **Developer** item appears at the end of the settings list.
4. Open the Developer item and turn **ADB** on. It listens on Wi-Fi port 5555 and stays on after rebooting. You turn it off in the same place.

There are other key sequences in that app that open factory calibration menus, touching keystone, focus and panel settings. Do not test them. Only the sequence above was used.

With ADB on, connect from a computer on the same network:

```bash
adb connect PROJECTOR_IP:5555
adb shell id
```

Because the firmware is `userdebug`, the connection already comes in as root, with nothing to unlock and nothing flashed to the boot partition. Root lasts until the projector reboots. One security caveat: with ADB on, any device on your Wi-Fi network can try to connect. If you are not going to use remote access afterwards, turn ADB off when you are done.

## Step 2: know what not to touch

Some apps are the projector itself. Disabling any of them can cost exactly the features that make the U4 worth it:

- **BYINTEK Settings** (`com.sdt.app.skysettings`): keystone correction, autofocus correction, the HDMI input picker and the Developer menu itself.
- **Projection service** (`com.sdt.projectionservice`): keystone and focus.
- **HiSilicon and SkyworthDigital packages** in general: platform and media, with a few tested exceptions in the debloat list.
- **tranScreen** (`com.android.toofifi`): this is what does AirPlay, Chromecast and DLNA. Keep it, especially if you mirror an iPhone.
- **Factory calibration apps**: they are the panel's safety net.

One confusing detail: the CORRECTION, OPTIONS, HDMI and OTA tiles on the stock screen are not separate apps. They are screens inside BYINTEK Settings. Keystone correction lives under Projector Settings, Display Correction, and HDMI is the system's own input picker.

## Step 3: back up before changing anything

Before disabling anything, back up. The light backup takes seconds and saves system info, the package list and the default launcher, enough to undo the debloat. The heavy backup, recommended, copies the important partitions of the device, about 2.6 GB in total, including the panel calibration ones.

Both scripts are in the [project repository](https://github.com/alvsconcelos/byintek-u4-debloat). One practical detail: the system partition stalls if copied in one go, so the script copies it in chunks.

As a final safety net, BYINTEK publishes the official recovery firmware for the U4 1080p on the product page. It goes, unrenamed, to the root of a FAT32 USB drive. Always download it from the official page for your exact model, because firmware for another version can kill the device.

## Step 4: debloat, disabling 21 factory apps

The method is simple and safe: **only disable, never uninstall**. A disabled app disappears from the screen, does not run, but stays on the device and comes back with one command. This also avoids a manufacturer trap: a boot script reinstalls some apps if they are missing. Disabled, they do not come back on their own, and rebooting the projector confirmed they stay gone.

Among the 21 disabled packages are:

- the **Zeasn ad and portal service**, the main target of the cleanup, and the Zeasn store;
- the Russian VK store, WPS Office for TV and the factory file manager;
- Google, carrier and SIM setup assistants, which make no sense on a projector;
- contacts sync, phone migration, wallpaper backup and the print service;
- Miracast, because in my case mirroring is over AirPlay, and the first-run setup wizard.

The full list, package by package, with an explanation of each one, is in the [repository README](https://github.com/alvsconcelos/byintek-u4-debloat).

### Hiding the ad service

The Zeasn service is persistent: it starts at boot even when disabled and has permission to install apps silently. With temporary root, besides disabling it, I hid the package. That is what made the ads disappear for good, including after rebooting.

### Language, keyboard and clock

To finish the cleanup, the system language was set to Brazilian Portuguese, the time zone was corrected to São Paulo, since the device was on GMT, and the factory Chinese keyboard was removed from the enabled ones. In its place came LeanKeyboard, a lightweight, open-source keyboard made for remote controls, available on the Play Store.

## Step 5: replace the launcher with a clean, lightweight one

Disabling the ads is not enough if the home screen is still Zeasn's. Order matters: first install the new launcher, set it as the home screen and confirm it opens. Only then disable the old one. Reversing that order can leave the projector on a black screen.

I used [CleanYourTV](https://github.com/Gathin23/cleanyourtv), a lightweight, open-source launcher that even ships an example configuration made for this projector model. It has no official ready-made APK, so you compile it from source, which is also a guarantee that you know what you are installing. The configuration I used puts the main apps in one row, a second line with Play Store, BYINTEK Settings, USB and AirPlay, and an Inputs button that opens the projector's own HDMI picker.

![Home screen of the BYINTEK U4 1080p projector after debloating, with the CleanYourTV launcher in Portuguese, no Zeasn ads, and shortcuts for Settings, USB, AirPlay and HDMI inputs](/images/byintek-u4-launcher-cleanyourtv.jpg)

*My BYINTEK U4 home screen after the cleanup: CleanYourTV launcher in Portuguese, no ads, with shortcuts for Settings, USB, AirPlay and the Inputs button for HDMI.*

If you do not want to compile anything, FLauncher has a ready-made APK, is lightweight and has no ads. I tested it, but found the look, an Apple TV-style icon grid, too ugly. A matter of taste.

## Result: what changed on my projector

- No Zeasn ads, no Russian store, no WPS and no Chinese keyboard.
- System in Portuguese, correct clock and a lightweight home screen, with shortcuts for Settings, USB, AirPlay and HDMI inputs.
- Autofocus and keystone correction remain in BYINTEK Settings, and AirPlay keeps mirroring the iPhone.
- I rebooted the projector to test: the new home screen came back on its own, the ads and disabled apps did not return, and the language stuck.
- No package uninstalled, so everything is reversible in minutes.

I also checked whether anything strange was running on the device, like a miner or outbound remote access, and found nothing. The most suspicious factory item was precisely the ad service, now disabled and hidden.

## How to revert everything

If anything does not please you, the repository includes a revert script that re-enables the packages, unhides the ad service and gives back the stock Zeasn home screen. Since nothing was uninstalled or permanently flashed, the projector returns to its factory state without needing recovery firmware.

## Full guide and scripts

This article is a summary of the process. The full step-by-step, with backup, debloat and revert scripts, the list of 21 packages and the launcher configuration, is in the public repository [github.com/alvsconcelos/byintek-u4-debloat](https://github.com/alvsconcelos/byintek-u4-debloat), in Portuguese and English. The launcher used is [CleanYourTV](https://github.com/Gathin23/cleanyourtv), by Gathin23, who gets the credit for the foundation of this work.

The process was executed with AI assistance, Muse, Muse Spark from Meta, directed and tested by me on my own unit. If you want an AI to do this for you, check out Muse, a personal AI agent. Redeem my code in Settings within 48 hours of joining and we will both get 1 billion Muse tokens. Code: `3YEBZC`, at [muse.ai/join](https://muse.ai/join). Then just point your Muse at the runbook in the repository and let it work on your local network.
