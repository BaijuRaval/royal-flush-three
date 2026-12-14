(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../home/sandbox/node_modules/howler/dist/howler.js
  var require_howler = __commonJS({
    "../home/sandbox/node_modules/howler/dist/howler.js"(exports) {
      (function() {
        "use strict";
        var HowlerGlobal2 = function() {
          this.init();
        };
        HowlerGlobal2.prototype = {
          /**
           * Initialize the global Howler object.
           * @return {Howler}
           */
          init: function() {
            var self = this || Howler3;
            self._counter = 1e3;
            self._html5AudioPool = [];
            self.html5PoolSize = 10;
            self._codecs = {};
            self._howls = [];
            self._muted = false;
            self._volume = 1;
            self._canPlayEvent = "canplaythrough";
            self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
            self.masterGain = null;
            self.noAudio = false;
            self.usingWebAudio = true;
            self.autoSuspend = true;
            self.ctx = null;
            self.autoUnlock = true;
            self._setup();
            return self;
          },
          /**
           * Get/set the global volume for all sounds.
           * @param  {Float} vol Volume from 0.0 to 1.0.
           * @return {Howler/Float}     Returns self or current volume.
           */
          volume: function(vol) {
            var self = this || Howler3;
            vol = parseFloat(vol);
            if (!self.ctx) {
              setupAudioContext();
            }
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              self._volume = vol;
              if (self._muted) {
                return self;
              }
              if (self.usingWebAudio) {
                self.masterGain.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node) {
                      sound._node.volume = sound._volume * vol;
                    }
                  }
                }
              }
              return self;
            }
            return self._volume;
          },
          /**
           * Handle muting and unmuting globally.
           * @param  {Boolean} muted Is muted or not.
           */
          mute: function(muted) {
            var self = this || Howler3;
            if (!self.ctx) {
              setupAudioContext();
            }
            self._muted = muted;
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler3.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound = self._howls[i]._soundById(ids[j]);
                  if (sound && sound._node) {
                    sound._node.muted = muted ? true : sound._muted;
                  }
                }
              }
            }
            return self;
          },
          /**
           * Handle stopping all sounds globally.
           */
          stop: function() {
            var self = this || Howler3;
            for (var i = 0; i < self._howls.length; i++) {
              self._howls[i].stop();
            }
            return self;
          },
          /**
           * Unload and destroy all currently loaded Howl objects.
           * @return {Howler}
           */
          unload: function() {
            var self = this || Howler3;
            for (var i = self._howls.length - 1; i >= 0; i--) {
              self._howls[i].unload();
            }
            if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
              self.ctx.close();
              self.ctx = null;
              setupAudioContext();
            }
            return self;
          },
          /**
           * Check for codec support of specific extension.
           * @param  {String} ext Audio file extention.
           * @return {Boolean}
           */
          codecs: function(ext) {
            return (this || Howler3)._codecs[ext.replace(/^x-/, "")];
          },
          /**
           * Setup various state values for global tracking.
           * @return {Howler}
           */
          _setup: function() {
            var self = this || Howler3;
            self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
            self._autoSuspend();
            if (!self.usingWebAudio) {
              if (typeof Audio !== "undefined") {
                try {
                  var test = new Audio();
                  if (typeof test.oncanplaythrough === "undefined") {
                    self._canPlayEvent = "canplay";
                  }
                } catch (e) {
                  self.noAudio = true;
                }
              } else {
                self.noAudio = true;
              }
            }
            try {
              var test = new Audio();
              if (test.muted) {
                self.noAudio = true;
              }
            } catch (e) {
            }
            if (!self.noAudio) {
              self._setupCodecs();
            }
            return self;
          },
          /**
           * Check for browser support for various codecs and cache the results.
           * @return {Howler}
           */
          _setupCodecs: function() {
            var self = this || Howler3;
            var audioTest = null;
            try {
              audioTest = typeof Audio !== "undefined" ? new Audio() : null;
            } catch (err) {
              return self;
            }
            if (!audioTest || typeof audioTest.canPlayType !== "function") {
              return self;
            }
            var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
            var ua = self._navigator ? self._navigator.userAgent : "";
            var checkOpera = ua.match(/OPR\/(\d+)/g);
            var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
            var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
            var safariVersion = ua.match(/Version\/(.*?) /);
            var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
            self._codecs = {
              mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
              mpeg: !!mpegTest,
              opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
              ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
              aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
              caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
              m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
              flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
            };
            return self;
          },
          /**
           * Some browsers/devices will only allow audio to be played after a user interaction.
           * Attempt to automatically unlock audio on the first user interaction.
           * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
           * @return {Howler}
           */
          _unlockAudio: function() {
            var self = this || Howler3;
            if (self._audioUnlocked || !self.ctx) {
              return;
            }
            self._audioUnlocked = false;
            self.autoUnlock = false;
            if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
              self._mobileUnloaded = true;
              self.unload();
            }
            self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
            var unlock = function(e) {
              while (self._html5AudioPool.length < self.html5PoolSize) {
                try {
                  var audioNode = new Audio();
                  audioNode._unlocked = true;
                  self._releaseHtml5Audio(audioNode);
                } catch (e2) {
                  self.noAudio = true;
                  break;
                }
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node && !sound._node._unlocked) {
                      sound._node._unlocked = true;
                      sound._node.load();
                    }
                  }
                }
              }
              self._autoResume();
              var source = self.ctx.createBufferSource();
              source.buffer = self._scratchBuffer;
              source.connect(self.ctx.destination);
              if (typeof source.start === "undefined") {
                source.noteOn(0);
              } else {
                source.start(0);
              }
              if (typeof self.ctx.resume === "function") {
                self.ctx.resume();
              }
              source.onended = function() {
                source.disconnect(0);
                self._audioUnlocked = true;
                document.removeEventListener("touchstart", unlock, true);
                document.removeEventListener("touchend", unlock, true);
                document.removeEventListener("click", unlock, true);
                document.removeEventListener("keydown", unlock, true);
                for (var i2 = 0; i2 < self._howls.length; i2++) {
                  self._howls[i2]._emit("unlock");
                }
              };
            };
            document.addEventListener("touchstart", unlock, true);
            document.addEventListener("touchend", unlock, true);
            document.addEventListener("click", unlock, true);
            document.addEventListener("keydown", unlock, true);
            return self;
          },
          /**
           * Get an unlocked HTML5 Audio object from the pool. If none are left,
           * return a new Audio object and throw a warning.
           * @return {Audio} HTML5 Audio object.
           */
          _obtainHtml5Audio: function() {
            var self = this || Howler3;
            if (self._html5AudioPool.length) {
              return self._html5AudioPool.pop();
            }
            var testPlay = new Audio().play();
            if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
              testPlay.catch(function() {
                console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
              });
            }
            return new Audio();
          },
          /**
           * Return an activated HTML5 Audio object to the pool.
           * @return {Howler}
           */
          _releaseHtml5Audio: function(audio) {
            var self = this || Howler3;
            if (audio._unlocked) {
              self._html5AudioPool.push(audio);
            }
            return self;
          },
          /**
           * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
           * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
           * @return {Howler}
           */
          _autoSuspend: function() {
            var self = this;
            if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (self._howls[i]._webAudio) {
                for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                  if (!self._howls[i]._sounds[j]._paused) {
                    return self;
                  }
                }
              }
            }
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
            }
            self._suspendTimer = setTimeout(function() {
              if (!self.autoSuspend) {
                return;
              }
              self._suspendTimer = null;
              self.state = "suspending";
              var handleSuspension = function() {
                self.state = "suspended";
                if (self._resumeAfterSuspend) {
                  delete self._resumeAfterSuspend;
                  self._autoResume();
                }
              };
              self.ctx.suspend().then(handleSuspension, handleSuspension);
            }, 3e4);
            return self;
          },
          /**
           * Automatically resume the Web Audio AudioContext when a new sound is played.
           * @return {Howler}
           */
          _autoResume: function() {
            var self = this;
            if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
              self.ctx.resume().then(function() {
                self.state = "running";
                for (var i = 0; i < self._howls.length; i++) {
                  self._howls[i]._emit("resume");
                }
              });
              if (self._suspendTimer) {
                clearTimeout(self._suspendTimer);
                self._suspendTimer = null;
              }
            } else if (self.state === "suspending") {
              self._resumeAfterSuspend = true;
            }
            return self;
          }
        };
        var Howler3 = new HowlerGlobal2();
        var Howl3 = function(o) {
          var self = this;
          if (!o.src || o.src.length === 0) {
            console.error("An array of source files must be passed with any new Howl.");
            return;
          }
          self.init(o);
        };
        Howl3.prototype = {
          /**
           * Initialize a new Howl group object.
           * @param  {Object} o Passed in properties for this group.
           * @return {Howl}
           */
          init: function(o) {
            var self = this;
            if (!Howler3.ctx) {
              setupAudioContext();
            }
            self._autoplay = o.autoplay || false;
            self._format = typeof o.format !== "string" ? o.format : [o.format];
            self._html5 = o.html5 || false;
            self._muted = o.mute || false;
            self._loop = o.loop || false;
            self._pool = o.pool || 5;
            self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
            self._rate = o.rate || 1;
            self._sprite = o.sprite || {};
            self._src = typeof o.src !== "string" ? o.src : [o.src];
            self._volume = o.volume !== void 0 ? o.volume : 1;
            self._xhr = {
              method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
              headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
              withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
            };
            self._duration = 0;
            self._state = "unloaded";
            self._sounds = [];
            self._endTimers = {};
            self._queue = [];
            self._playLock = false;
            self._onend = o.onend ? [{ fn: o.onend }] : [];
            self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
            self._onload = o.onload ? [{ fn: o.onload }] : [];
            self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
            self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
            self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
            self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
            self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
            self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
            self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
            self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
            self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
            self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
            self._onresume = [];
            self._webAudio = Howler3.usingWebAudio && !self._html5;
            if (typeof Howler3.ctx !== "undefined" && Howler3.ctx && Howler3.autoUnlock) {
              Howler3._unlockAudio();
            }
            Howler3._howls.push(self);
            if (self._autoplay) {
              self._queue.push({
                event: "play",
                action: function() {
                  self.play();
                }
              });
            }
            if (self._preload && self._preload !== "none") {
              self.load();
            }
            return self;
          },
          /**
           * Load the audio file.
           * @return {Howler}
           */
          load: function() {
            var self = this;
            var url = null;
            if (Howler3.noAudio) {
              self._emit("loaderror", null, "No audio support.");
              return;
            }
            if (typeof self._src === "string") {
              self._src = [self._src];
            }
            for (var i = 0; i < self._src.length; i++) {
              var ext, str;
              if (self._format && self._format[i]) {
                ext = self._format[i];
              } else {
                str = self._src[i];
                if (typeof str !== "string") {
                  self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                  continue;
                }
                ext = /^data:audio\/([^;,]+);/i.exec(str);
                if (!ext) {
                  ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
                }
                if (ext) {
                  ext = ext[1].toLowerCase();
                }
              }
              if (!ext) {
                console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
              }
              if (ext && Howler3.codecs(ext)) {
                url = self._src[i];
                break;
              }
            }
            if (!url) {
              self._emit("loaderror", null, "No codec support for selected audio sources.");
              return;
            }
            self._src = url;
            self._state = "loading";
            if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
              self._html5 = true;
              self._webAudio = false;
            }
            new Sound2(self);
            if (self._webAudio) {
              loadBuffer(self);
            }
            return self;
          },
          /**
           * Play a sound or resume previous playback.
           * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Number}          Sound ID.
           */
          play: function(sprite, internal) {
            var self = this;
            var id = null;
            if (typeof sprite === "number") {
              id = sprite;
              sprite = null;
            } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
              return null;
            } else if (typeof sprite === "undefined") {
              sprite = "__default";
              if (!self._playLock) {
                var num = 0;
                for (var i = 0; i < self._sounds.length; i++) {
                  if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                    num++;
                    id = self._sounds[i]._id;
                  }
                }
                if (num === 1) {
                  sprite = null;
                } else {
                  id = null;
                }
              }
            }
            var sound = id ? self._soundById(id) : self._inactiveSound();
            if (!sound) {
              return null;
            }
            if (id && !sprite) {
              sprite = sound._sprite || "__default";
            }
            if (self._state !== "loaded") {
              sound._sprite = sprite;
              sound._ended = false;
              var soundId = sound._id;
              self._queue.push({
                event: "play",
                action: function() {
                  self.play(soundId);
                }
              });
              return soundId;
            }
            if (id && !sound._paused) {
              if (!internal) {
                self._loadQueue("play");
              }
              return sound._id;
            }
            if (self._webAudio) {
              Howler3._autoResume();
            }
            var seek = Math.max(0, sound._seek > 0 ? sound._seek : self._sprite[sprite][0] / 1e3);
            var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek);
            var timeout = duration * 1e3 / Math.abs(sound._rate);
            var start = self._sprite[sprite][0] / 1e3;
            var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
            sound._sprite = sprite;
            sound._ended = false;
            var setParams = function() {
              sound._paused = false;
              sound._seek = seek;
              sound._start = start;
              sound._stop = stop;
              sound._loop = !!(sound._loop || self._sprite[sprite][2]);
            };
            if (seek >= stop) {
              self._ended(sound);
              return;
            }
            var node = sound._node;
            if (self._webAudio) {
              var playWebAudio = function() {
                self._playLock = false;
                setParams();
                self._refreshBuffer(sound);
                var vol = sound._muted || self._muted ? 0 : sound._volume;
                node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                sound._playStart = Howler3.ctx.currentTime;
                if (typeof node.bufferSource.start === "undefined") {
                  sound._loop ? node.bufferSource.noteGrainOn(0, seek, 86400) : node.bufferSource.noteGrainOn(0, seek, duration);
                } else {
                  sound._loop ? node.bufferSource.start(0, seek, 86400) : node.bufferSource.start(0, seek, duration);
                }
                if (timeout !== Infinity) {
                  self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                }
                if (!internal) {
                  setTimeout(function() {
                    self._emit("play", sound._id);
                    self._loadQueue();
                  }, 0);
                }
              };
              if (Howler3.state === "running" && Howler3.ctx.state !== "interrupted") {
                playWebAudio();
              } else {
                self._playLock = true;
                self.once("resume", playWebAudio);
                self._clearTimer(sound._id);
              }
            } else {
              var playHtml5 = function() {
                node.currentTime = seek;
                node.muted = sound._muted || self._muted || Howler3._muted || node.muted;
                node.volume = sound._volume * Howler3.volume();
                node.playbackRate = sound._rate;
                try {
                  var play = node.play();
                  if (play && typeof Promise !== "undefined" && (play instanceof Promise || typeof play.then === "function")) {
                    self._playLock = true;
                    setParams();
                    play.then(function() {
                      self._playLock = false;
                      node._unlocked = true;
                      if (!internal) {
                        self._emit("play", sound._id);
                      } else {
                        self._loadQueue();
                      }
                    }).catch(function() {
                      self._playLock = false;
                      self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                      sound._ended = true;
                      sound._paused = true;
                    });
                  } else if (!internal) {
                    self._playLock = false;
                    setParams();
                    self._emit("play", sound._id);
                  }
                  node.playbackRate = sound._rate;
                  if (node.paused) {
                    self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    return;
                  }
                  if (sprite !== "__default" || sound._loop) {
                    self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                  } else {
                    self._endTimers[sound._id] = function() {
                      self._ended(sound);
                      node.removeEventListener("ended", self._endTimers[sound._id], false);
                    };
                    node.addEventListener("ended", self._endTimers[sound._id], false);
                  }
                } catch (err) {
                  self._emit("playerror", sound._id, err);
                }
              };
              if (node.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
                node.src = self._src;
                node.load();
              }
              var loadedNoReadyState = window && window.ejecta || !node.readyState && Howler3._navigator.isCocoonJS;
              if (node.readyState >= 3 || loadedNoReadyState) {
                playHtml5();
              } else {
                self._playLock = true;
                self._state = "loading";
                var listener = function() {
                  self._state = "loaded";
                  playHtml5();
                  node.removeEventListener(Howler3._canPlayEvent, listener, false);
                };
                node.addEventListener(Howler3._canPlayEvent, listener, false);
                self._clearTimer(sound._id);
              }
            }
            return sound._id;
          },
          /**
           * Pause playback and save current position.
           * @param  {Number} id The sound ID (empty to pause all in group).
           * @return {Howl}
           */
          pause: function(id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "pause",
                action: function() {
                  self.pause(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound && !sound._paused) {
                sound._seek = self.seek(ids[i]);
                sound._rateSeek = 0;
                sound._paused = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (!sound._node.bufferSource) {
                      continue;
                    }
                    if (typeof sound._node.bufferSource.stop === "undefined") {
                      sound._node.bufferSource.noteOff(0);
                    } else {
                      sound._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound._node);
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.pause();
                  }
                }
              }
              if (!arguments[1]) {
                self._emit("pause", sound ? sound._id : null);
              }
            }
            return self;
          },
          /**
           * Stop playback and reset to start.
           * @param  {Number} id The sound ID (empty to stop all in group).
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Howl}
           */
          stop: function(id, internal) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "stop",
                action: function() {
                  self.stop(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._seek = sound._start || 0;
                sound._rateSeek = 0;
                sound._paused = true;
                sound._ended = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (sound._node.bufferSource) {
                      if (typeof sound._node.bufferSource.stop === "undefined") {
                        sound._node.bufferSource.noteOff(0);
                      } else {
                        sound._node.bufferSource.stop(0);
                      }
                      self._cleanBuffer(sound._node);
                    }
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.currentTime = sound._start || 0;
                    sound._node.pause();
                    if (sound._node.duration === Infinity) {
                      self._clearSound(sound._node);
                    }
                  }
                }
                if (!internal) {
                  self._emit("stop", sound._id);
                }
              }
            }
            return self;
          },
          /**
           * Mute/unmute a single sound or all sounds in this Howl group.
           * @param  {Boolean} muted Set to true to mute and false to unmute.
           * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
           * @return {Howl}
           */
          mute: function(muted, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "mute",
                action: function() {
                  self.mute(muted, id);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              if (typeof muted === "boolean") {
                self._muted = muted;
              } else {
                return self._muted;
              }
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._muted = muted;
                if (sound._interval) {
                  self._stopFade(sound._id);
                }
                if (self._webAudio && sound._node) {
                  sound._node.gain.setValueAtTime(muted ? 0 : sound._volume, Howler3.ctx.currentTime);
                } else if (sound._node) {
                  sound._node.muted = Howler3._muted ? true : muted;
                }
                self._emit("mute", sound._id);
              }
            }
            return self;
          },
          /**
           * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
           *   volume() -> Returns the group's volume value.
           *   volume(id) -> Returns the sound id's current volume.
           *   volume(vol) -> Sets the volume of all sounds in this Howl group.
           *   volume(vol, id) -> Sets the volume of passed sound id.
           * @return {Howl/Number} Returns self or current volume.
           */
          volume: function() {
            var self = this;
            var args = arguments;
            var vol, id;
            if (args.length === 0) {
              return self._volume;
            } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                vol = parseFloat(args[0]);
              }
            } else if (args.length >= 2) {
              vol = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "volume",
                  action: function() {
                    self.volume.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._volume = vol;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  sound._volume = vol;
                  if (!args[2]) {
                    self._stopFade(id[i]);
                  }
                  if (self._webAudio && sound._node && !sound._muted) {
                    sound._node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                  } else if (sound._node && !sound._muted) {
                    sound._node.volume = vol * Howler3.volume();
                  }
                  self._emit("volume", sound._id);
                }
              }
            } else {
              sound = id ? self._soundById(id) : self._sounds[0];
              return sound ? sound._volume : 0;
            }
            return self;
          },
          /**
           * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id (omit to fade all sounds).
           * @return {Howl}
           */
          fade: function(from, to, len, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "fade",
                action: function() {
                  self.fade(from, to, len, id);
                }
              });
              return self;
            }
            from = Math.min(Math.max(0, parseFloat(from)), 1);
            to = Math.min(Math.max(0, parseFloat(to)), 1);
            len = parseFloat(len);
            self.volume(from, id);
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                if (!id) {
                  self._stopFade(ids[i]);
                }
                if (self._webAudio && !sound._muted) {
                  var currentTime = Howler3.ctx.currentTime;
                  var end = currentTime + len / 1e3;
                  sound._volume = from;
                  sound._node.gain.setValueAtTime(from, currentTime);
                  sound._node.gain.linearRampToValueAtTime(to, end);
                }
                self._startFadeInterval(sound, from, to, len, ids[i], typeof id === "undefined");
              }
            }
            return self;
          },
          /**
           * Starts the internal interval to fade a sound.
           * @param  {Object} sound Reference to sound to fade.
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id to fade.
           * @param  {Boolean} isGroup   If true, set the volume on the group.
           */
          _startFadeInterval: function(sound, from, to, len, id, isGroup) {
            var self = this;
            var vol = from;
            var diff = to - from;
            var steps = Math.abs(diff / 0.01);
            var stepLen = Math.max(4, steps > 0 ? len / steps : len);
            var lastTick = Date.now();
            sound._fadeTo = to;
            sound._interval = setInterval(function() {
              var tick = (Date.now() - lastTick) / len;
              lastTick = Date.now();
              vol += diff * tick;
              vol = Math.round(vol * 100) / 100;
              if (diff < 0) {
                vol = Math.max(to, vol);
              } else {
                vol = Math.min(to, vol);
              }
              if (self._webAudio) {
                sound._volume = vol;
              } else {
                self.volume(vol, sound._id, true);
              }
              if (isGroup) {
                self._volume = vol;
              }
              if (to < from && vol <= to || to > from && vol >= to) {
                clearInterval(sound._interval);
                sound._interval = null;
                sound._fadeTo = null;
                self.volume(to, sound._id);
                self._emit("fade", sound._id);
              }
            }, stepLen);
          },
          /**
           * Internal method that stops the currently playing fade when
           * a new fade starts, volume is changed or the sound is stopped.
           * @param  {Number} id The sound id.
           * @return {Howl}
           */
          _stopFade: function(id) {
            var self = this;
            var sound = self._soundById(id);
            if (sound && sound._interval) {
              if (self._webAudio) {
                sound._node.gain.cancelScheduledValues(Howler3.ctx.currentTime);
              }
              clearInterval(sound._interval);
              sound._interval = null;
              self.volume(sound._fadeTo, id);
              sound._fadeTo = null;
              self._emit("fade", id);
            }
            return self;
          },
          /**
           * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
           *   loop() -> Returns the group's loop value.
           *   loop(id) -> Returns the sound id's loop value.
           *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
           *   loop(loop, id) -> Sets the loop value of passed sound id.
           * @return {Howl/Boolean} Returns self or current loop value.
           */
          loop: function() {
            var self = this;
            var args = arguments;
            var loop, id, sound;
            if (args.length === 0) {
              return self._loop;
            } else if (args.length === 1) {
              if (typeof args[0] === "boolean") {
                loop = args[0];
                self._loop = loop;
              } else {
                sound = self._soundById(parseInt(args[0], 10));
                return sound ? sound._loop : false;
              }
            } else if (args.length === 2) {
              loop = args[0];
              id = parseInt(args[1], 10);
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              sound = self._soundById(ids[i]);
              if (sound) {
                sound._loop = loop;
                if (self._webAudio && sound._node && sound._node.bufferSource) {
                  sound._node.bufferSource.loop = loop;
                  if (loop) {
                    sound._node.bufferSource.loopStart = sound._start || 0;
                    sound._node.bufferSource.loopEnd = sound._stop;
                    if (self.playing(ids[i])) {
                      self.pause(ids[i], true);
                      self.play(ids[i], true);
                    }
                  }
                }
              }
            }
            return self;
          },
          /**
           * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   rate() -> Returns the first sound node's current playback rate.
           *   rate(id) -> Returns the sound id's current playback rate.
           *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
           *   rate(rate, id) -> Sets the playback rate of passed sound id.
           * @return {Howl/Number} Returns self or the current playback rate.
           */
          rate: function() {
            var self = this;
            var args = arguments;
            var rate, id;
            if (args.length === 0) {
              id = self._sounds[0]._id;
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                rate = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              rate = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof rate === "number") {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "rate",
                  action: function() {
                    self.rate.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._rate = rate;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  if (self.playing(id[i])) {
                    sound._rateSeek = self.seek(id[i]);
                    sound._playStart = self._webAudio ? Howler3.ctx.currentTime : sound._playStart;
                  }
                  sound._rate = rate;
                  if (self._webAudio && sound._node && sound._node.bufferSource) {
                    sound._node.bufferSource.playbackRate.setValueAtTime(rate, Howler3.ctx.currentTime);
                  } else if (sound._node) {
                    sound._node.playbackRate = rate;
                  }
                  var seek = self.seek(id[i]);
                  var duration = (self._sprite[sound._sprite][0] + self._sprite[sound._sprite][1]) / 1e3 - seek;
                  var timeout = duration * 1e3 / Math.abs(sound._rate);
                  if (self._endTimers[id[i]] || !sound._paused) {
                    self._clearTimer(id[i]);
                    self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound), timeout);
                  }
                  self._emit("rate", sound._id);
                }
              }
            } else {
              sound = self._soundById(id);
              return sound ? sound._rate : self._rate;
            }
            return self;
          },
          /**
           * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   seek() -> Returns the first sound node's current seek position.
           *   seek(id) -> Returns the sound id's current seek position.
           *   seek(seek) -> Sets the seek position of the first sound node.
           *   seek(seek, id) -> Sets the seek position of passed sound id.
           * @return {Howl/Number} Returns self or the current seek position.
           */
          seek: function() {
            var self = this;
            var args = arguments;
            var seek, id;
            if (args.length === 0) {
              if (self._sounds.length) {
                id = self._sounds[0]._id;
              }
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else if (self._sounds.length) {
                id = self._sounds[0]._id;
                seek = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              seek = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            if (typeof id === "undefined") {
              return 0;
            }
            if (typeof seek === "number" && (self._state !== "loaded" || self._playLock)) {
              self._queue.push({
                event: "seek",
                action: function() {
                  self.seek.apply(self, args);
                }
              });
              return self;
            }
            var sound = self._soundById(id);
            if (sound) {
              if (typeof seek === "number" && seek >= 0) {
                var playing = self.playing(id);
                if (playing) {
                  self.pause(id, true);
                }
                sound._seek = seek;
                sound._ended = false;
                self._clearTimer(id);
                if (!self._webAudio && sound._node && !isNaN(sound._node.duration)) {
                  sound._node.currentTime = seek;
                }
                var seekAndEmit = function() {
                  if (playing) {
                    self.play(id, true);
                  }
                  self._emit("seek", id);
                };
                if (playing && !self._webAudio) {
                  var emitSeek = function() {
                    if (!self._playLock) {
                      seekAndEmit();
                    } else {
                      setTimeout(emitSeek, 0);
                    }
                  };
                  setTimeout(emitSeek, 0);
                } else {
                  seekAndEmit();
                }
              } else {
                if (self._webAudio) {
                  var realTime = self.playing(id) ? Howler3.ctx.currentTime - sound._playStart : 0;
                  var rateSeek = sound._rateSeek ? sound._rateSeek - sound._seek : 0;
                  return sound._seek + (rateSeek + realTime * Math.abs(sound._rate));
                } else {
                  return sound._node.currentTime;
                }
              }
            }
            return self;
          },
          /**
           * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
           * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
           * @return {Boolean} True if playing and false if not.
           */
          playing: function(id) {
            var self = this;
            if (typeof id === "number") {
              var sound = self._soundById(id);
              return sound ? !sound._paused : false;
            }
            for (var i = 0; i < self._sounds.length; i++) {
              if (!self._sounds[i]._paused) {
                return true;
              }
            }
            return false;
          },
          /**
           * Get the duration of this sound. Passing a sound id will return the sprite duration.
           * @param  {Number} id The sound id to check. If none is passed, return full source duration.
           * @return {Number} Audio duration in seconds.
           */
          duration: function(id) {
            var self = this;
            var duration = self._duration;
            var sound = self._soundById(id);
            if (sound) {
              duration = self._sprite[sound._sprite][1] / 1e3;
            }
            return duration;
          },
          /**
           * Returns the current loaded state of this Howl.
           * @return {String} 'unloaded', 'loading', 'loaded'
           */
          state: function() {
            return this._state;
          },
          /**
           * Unload and destroy the current Howl object.
           * This will immediately stop all sound instances attached to this group.
           */
          unload: function() {
            var self = this;
            var sounds = self._sounds;
            for (var i = 0; i < sounds.length; i++) {
              if (!sounds[i]._paused) {
                self.stop(sounds[i]._id);
              }
              if (!self._webAudio) {
                self._clearSound(sounds[i]._node);
                sounds[i]._node.removeEventListener("error", sounds[i]._errorFn, false);
                sounds[i]._node.removeEventListener(Howler3._canPlayEvent, sounds[i]._loadFn, false);
                sounds[i]._node.removeEventListener("ended", sounds[i]._endFn, false);
                Howler3._releaseHtml5Audio(sounds[i]._node);
              }
              delete sounds[i]._node;
              self._clearTimer(sounds[i]._id);
            }
            var index = Howler3._howls.indexOf(self);
            if (index >= 0) {
              Howler3._howls.splice(index, 1);
            }
            var remCache = true;
            for (i = 0; i < Howler3._howls.length; i++) {
              if (Howler3._howls[i]._src === self._src || self._src.indexOf(Howler3._howls[i]._src) >= 0) {
                remCache = false;
                break;
              }
            }
            if (cache && remCache) {
              delete cache[self._src];
            }
            Howler3.noAudio = false;
            self._state = "unloaded";
            self._sounds = [];
            self = null;
            return null;
          },
          /**
           * Listen to a custom event.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
           * @return {Howl}
           */
          on: function(event, fn, id, once) {
            var self = this;
            var events = self["_on" + event];
            if (typeof fn === "function") {
              events.push(once ? { id, fn, once } : { id, fn });
            }
            return self;
          },
          /**
           * Remove a custom event. Call without parameters to remove all events.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to remove. Leave empty to remove all.
           * @param  {Number}   id    (optional) Only remove events for this sound.
           * @return {Howl}
           */
          off: function(event, fn, id) {
            var self = this;
            var events = self["_on" + event];
            var i = 0;
            if (typeof fn === "number") {
              id = fn;
              fn = null;
            }
            if (fn || id) {
              for (i = 0; i < events.length; i++) {
                var isId = id === events[i].id;
                if (fn === events[i].fn && isId || !fn && isId) {
                  events.splice(i, 1);
                  break;
                }
              }
            } else if (event) {
              self["_on" + event] = [];
            } else {
              var keys = Object.keys(self);
              for (i = 0; i < keys.length; i++) {
                if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                  self[keys[i]] = [];
                }
              }
            }
            return self;
          },
          /**
           * Listen to a custom event and remove it once fired.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @return {Howl}
           */
          once: function(event, fn, id) {
            var self = this;
            self.on(event, fn, id, 1);
            return self;
          },
          /**
           * Emit all events of a specific type and pass the sound id.
           * @param  {String} event Event name.
           * @param  {Number} id    Sound ID.
           * @param  {Number} msg   Message to go with event.
           * @return {Howl}
           */
          _emit: function(event, id, msg) {
            var self = this;
            var events = self["_on" + event];
            for (var i = events.length - 1; i >= 0; i--) {
              if (!events[i].id || events[i].id === id || event === "load") {
                setTimeout(function(fn) {
                  fn.call(this, id, msg);
                }.bind(self, events[i].fn), 0);
                if (events[i].once) {
                  self.off(event, events[i].fn, events[i].id);
                }
              }
            }
            self._loadQueue(event);
            return self;
          },
          /**
           * Queue of actions initiated before the sound has loaded.
           * These will be called in sequence, with the next only firing
           * after the previous has finished executing (even if async like play).
           * @return {Howl}
           */
          _loadQueue: function(event) {
            var self = this;
            if (self._queue.length > 0) {
              var task = self._queue[0];
              if (task.event === event) {
                self._queue.shift();
                self._loadQueue();
              }
              if (!event) {
                task.action();
              }
            }
            return self;
          },
          /**
           * Fired when playback ends at the end of the duration.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _ended: function(sound) {
            var self = this;
            var sprite = sound._sprite;
            if (!self._webAudio && sound._node && !sound._node.paused && !sound._node.ended && sound._node.currentTime < sound._stop) {
              setTimeout(self._ended.bind(self, sound), 100);
              return self;
            }
            var loop = !!(sound._loop || self._sprite[sprite][2]);
            self._emit("end", sound._id);
            if (!self._webAudio && loop) {
              self.stop(sound._id, true).play(sound._id);
            }
            if (self._webAudio && loop) {
              self._emit("play", sound._id);
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              sound._playStart = Howler3.ctx.currentTime;
              var timeout = (sound._stop - sound._start) * 1e3 / Math.abs(sound._rate);
              self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
            }
            if (self._webAudio && !loop) {
              sound._paused = true;
              sound._ended = true;
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              self._clearTimer(sound._id);
              self._cleanBuffer(sound._node);
              Howler3._autoSuspend();
            }
            if (!self._webAudio && !loop) {
              self.stop(sound._id, true);
            }
            return self;
          },
          /**
           * Clear the end timer for a sound playback.
           * @param  {Number} id The sound ID.
           * @return {Howl}
           */
          _clearTimer: function(id) {
            var self = this;
            if (self._endTimers[id]) {
              if (typeof self._endTimers[id] !== "function") {
                clearTimeout(self._endTimers[id]);
              } else {
                var sound = self._soundById(id);
                if (sound && sound._node) {
                  sound._node.removeEventListener("ended", self._endTimers[id], false);
                }
              }
              delete self._endTimers[id];
            }
            return self;
          },
          /**
           * Return the sound identified by this ID, or return null.
           * @param  {Number} id Sound ID
           * @return {Object}    Sound object or null.
           */
          _soundById: function(id) {
            var self = this;
            for (var i = 0; i < self._sounds.length; i++) {
              if (id === self._sounds[i]._id) {
                return self._sounds[i];
              }
            }
            return null;
          },
          /**
           * Return an inactive sound from the pool or create a new one.
           * @return {Sound} Sound playback object.
           */
          _inactiveSound: function() {
            var self = this;
            self._drain();
            for (var i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                return self._sounds[i].reset();
              }
            }
            return new Sound2(self);
          },
          /**
           * Drain excess inactive sounds from the pool.
           */
          _drain: function() {
            var self = this;
            var limit = self._pool;
            var cnt = 0;
            var i = 0;
            if (self._sounds.length < limit) {
              return;
            }
            for (i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                cnt++;
              }
            }
            for (i = self._sounds.length - 1; i >= 0; i--) {
              if (cnt <= limit) {
                return;
              }
              if (self._sounds[i]._ended) {
                if (self._webAudio && self._sounds[i]._node) {
                  self._sounds[i]._node.disconnect(0);
                }
                self._sounds.splice(i, 1);
                cnt--;
              }
            }
          },
          /**
           * Get all ID's from the sounds pool.
           * @param  {Number} id Only return one ID if one is passed.
           * @return {Array}    Array of IDs.
           */
          _getSoundIds: function(id) {
            var self = this;
            if (typeof id === "undefined") {
              var ids = [];
              for (var i = 0; i < self._sounds.length; i++) {
                ids.push(self._sounds[i]._id);
              }
              return ids;
            } else {
              return [id];
            }
          },
          /**
           * Load the sound back into the buffer source.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _refreshBuffer: function(sound) {
            var self = this;
            sound._node.bufferSource = Howler3.ctx.createBufferSource();
            sound._node.bufferSource.buffer = cache[self._src];
            if (sound._panner) {
              sound._node.bufferSource.connect(sound._panner);
            } else {
              sound._node.bufferSource.connect(sound._node);
            }
            sound._node.bufferSource.loop = sound._loop;
            if (sound._loop) {
              sound._node.bufferSource.loopStart = sound._start || 0;
              sound._node.bufferSource.loopEnd = sound._stop || 0;
            }
            sound._node.bufferSource.playbackRate.setValueAtTime(sound._rate, Howler3.ctx.currentTime);
            return self;
          },
          /**
           * Prevent memory leaks by cleaning up the buffer source after playback.
           * @param  {Object} node Sound's audio node containing the buffer source.
           * @return {Howl}
           */
          _cleanBuffer: function(node) {
            var self = this;
            var isIOS = Howler3._navigator && Howler3._navigator.vendor.indexOf("Apple") >= 0;
            if (!node.bufferSource) {
              return self;
            }
            if (Howler3._scratchBuffer && node.bufferSource) {
              node.bufferSource.onended = null;
              node.bufferSource.disconnect(0);
              if (isIOS) {
                try {
                  node.bufferSource.buffer = Howler3._scratchBuffer;
                } catch (e) {
                }
              }
            }
            node.bufferSource = null;
            return self;
          },
          /**
           * Set the source to a 0-second silence to stop any downloading (except in IE).
           * @param  {Object} node Audio node to clear.
           */
          _clearSound: function(node) {
            var checkIE = /MSIE |Trident\//.test(Howler3._navigator && Howler3._navigator.userAgent);
            if (!checkIE) {
              node.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
            }
          }
        };
        var Sound2 = function(howl) {
          this._parent = howl;
          this.init();
        };
        Sound2.prototype = {
          /**
           * Initialize a new Sound object.
           * @return {Sound}
           */
          init: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            parent._sounds.push(self);
            self.create();
            return self;
          },
          /**
           * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
           * @return {Sound}
           */
          create: function() {
            var self = this;
            var parent = self._parent;
            var volume = Howler3._muted || self._muted || self._parent._muted ? 0 : self._volume;
            if (parent._webAudio) {
              self._node = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
              self._node.gain.setValueAtTime(volume, Howler3.ctx.currentTime);
              self._node.paused = true;
              self._node.connect(Howler3.masterGain);
            } else if (!Howler3.noAudio) {
              self._node = Howler3._obtainHtml5Audio();
              self._errorFn = self._errorListener.bind(self);
              self._node.addEventListener("error", self._errorFn, false);
              self._loadFn = self._loadListener.bind(self);
              self._node.addEventListener(Howler3._canPlayEvent, self._loadFn, false);
              self._endFn = self._endListener.bind(self);
              self._node.addEventListener("ended", self._endFn, false);
              self._node.src = parent._src;
              self._node.preload = parent._preload === true ? "auto" : parent._preload;
              self._node.volume = volume * Howler3.volume();
              self._node.load();
            }
            return self;
          },
          /**
           * Reset the parameters of this sound to the original state (for recycle).
           * @return {Sound}
           */
          reset: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._rateSeek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            return self;
          },
          /**
           * HTML5 Audio error listener callback.
           */
          _errorListener: function() {
            var self = this;
            self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
            self._node.removeEventListener("error", self._errorFn, false);
          },
          /**
           * HTML5 Audio canplaythrough listener callback.
           */
          _loadListener: function() {
            var self = this;
            var parent = self._parent;
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (Object.keys(parent._sprite).length === 0) {
              parent._sprite = { __default: [0, parent._duration * 1e3] };
            }
            if (parent._state !== "loaded") {
              parent._state = "loaded";
              parent._emit("load");
              parent._loadQueue();
            }
            self._node.removeEventListener(Howler3._canPlayEvent, self._loadFn, false);
          },
          /**
           * HTML5 Audio ended listener callback.
           */
          _endListener: function() {
            var self = this;
            var parent = self._parent;
            if (parent._duration === Infinity) {
              parent._duration = Math.ceil(self._node.duration * 10) / 10;
              if (parent._sprite.__default[1] === Infinity) {
                parent._sprite.__default[1] = parent._duration * 1e3;
              }
              parent._ended(self);
            }
            self._node.removeEventListener("ended", self._endFn, false);
          }
        };
        var cache = {};
        var loadBuffer = function(self) {
          var url = self._src;
          if (cache[url]) {
            self._duration = cache[url].duration;
            loadSound(self);
            return;
          }
          if (/^data:[^;]+;base64,/.test(url)) {
            var data = atob(url.split(",")[1]);
            var dataView = new Uint8Array(data.length);
            for (var i = 0; i < data.length; ++i) {
              dataView[i] = data.charCodeAt(i);
            }
            decodeAudioData(dataView.buffer, self);
          } else {
            var xhr = new XMLHttpRequest();
            xhr.open(self._xhr.method, url, true);
            xhr.withCredentials = self._xhr.withCredentials;
            xhr.responseType = "arraybuffer";
            if (self._xhr.headers) {
              Object.keys(self._xhr.headers).forEach(function(key) {
                xhr.setRequestHeader(key, self._xhr.headers[key]);
              });
            }
            xhr.onload = function() {
              var code = (xhr.status + "")[0];
              if (code !== "0" && code !== "2" && code !== "3") {
                self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
                return;
              }
              decodeAudioData(xhr.response, self);
            };
            xhr.onerror = function() {
              if (self._webAudio) {
                self._html5 = true;
                self._webAudio = false;
                self._sounds = [];
                delete cache[url];
                self.load();
              }
            };
            safeXhrSend(xhr);
          }
        };
        var safeXhrSend = function(xhr) {
          try {
            xhr.send();
          } catch (e) {
            xhr.onerror();
          }
        };
        var decodeAudioData = function(arraybuffer, self) {
          var error = function() {
            self._emit("loaderror", null, "Decoding audio data failed.");
          };
          var success = function(buffer) {
            if (buffer && self._sounds.length > 0) {
              cache[self._src] = buffer;
              loadSound(self, buffer);
            } else {
              error();
            }
          };
          if (typeof Promise !== "undefined" && Howler3.ctx.decodeAudioData.length === 1) {
            Howler3.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
          } else {
            Howler3.ctx.decodeAudioData(arraybuffer, success, error);
          }
        };
        var loadSound = function(self, buffer) {
          if (buffer && !self._duration) {
            self._duration = buffer.duration;
          }
          if (Object.keys(self._sprite).length === 0) {
            self._sprite = { __default: [0, self._duration * 1e3] };
          }
          if (self._state !== "loaded") {
            self._state = "loaded";
            self._emit("load");
            self._loadQueue();
          }
        };
        var setupAudioContext = function() {
          if (!Howler3.usingWebAudio) {
            return;
          }
          try {
            if (typeof AudioContext !== "undefined") {
              Howler3.ctx = new AudioContext();
            } else if (typeof webkitAudioContext !== "undefined") {
              Howler3.ctx = new webkitAudioContext();
            } else {
              Howler3.usingWebAudio = false;
            }
          } catch (e) {
            Howler3.usingWebAudio = false;
          }
          if (!Howler3.ctx) {
            Howler3.usingWebAudio = false;
          }
          var iOS = /iP(hone|od|ad)/.test(Howler3._navigator && Howler3._navigator.platform);
          var appVersion = Howler3._navigator && Howler3._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
          var version = appVersion ? parseInt(appVersion[1], 10) : null;
          if (iOS && version && version < 9) {
            var safari = /safari/.test(Howler3._navigator && Howler3._navigator.userAgent.toLowerCase());
            if (Howler3._navigator && !safari) {
              Howler3.usingWebAudio = false;
            }
          }
          if (Howler3.usingWebAudio) {
            Howler3.masterGain = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
            Howler3.masterGain.gain.setValueAtTime(Howler3._muted ? 0 : Howler3._volume, Howler3.ctx.currentTime);
            Howler3.masterGain.connect(Howler3.ctx.destination);
          }
          Howler3._setup();
        };
        if (typeof define === "function" && define.amd) {
          define([], function() {
            return {
              Howler: Howler3,
              Howl: Howl3
            };
          });
        }
        if (typeof exports !== "undefined") {
          exports.Howler = Howler3;
          exports.Howl = Howl3;
        }
        if (typeof global !== "undefined") {
          global.HowlerGlobal = HowlerGlobal2;
          global.Howler = Howler3;
          global.Howl = Howl3;
          global.Sound = Sound2;
        } else if (typeof window !== "undefined") {
          window.HowlerGlobal = HowlerGlobal2;
          window.Howler = Howler3;
          window.Howl = Howl3;
          window.Sound = Sound2;
        }
      })();
      (function() {
        "use strict";
        HowlerGlobal.prototype._pos = [0, 0, 0];
        HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
        HowlerGlobal.prototype.stereo = function(pan) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].stereo(pan);
          }
          return self;
        };
        HowlerGlobal.prototype.pos = function(x, y, z) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          y = typeof y !== "number" ? self._pos[1] : y;
          z = typeof z !== "number" ? self._pos[2] : z;
          if (typeof x === "number") {
            self._pos = [x, y, z];
            if (typeof self.ctx.listener.positionX !== "undefined") {
              self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
            }
          } else {
            return self._pos;
          }
          return self;
        };
        HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          var or = self._orientation;
          y = typeof y !== "number" ? or[1] : y;
          z = typeof z !== "number" ? or[2] : z;
          xUp = typeof xUp !== "number" ? or[3] : xUp;
          yUp = typeof yUp !== "number" ? or[4] : yUp;
          zUp = typeof zUp !== "number" ? or[5] : zUp;
          if (typeof x === "number") {
            self._orientation = [x, y, z, xUp, yUp, zUp];
            if (typeof self.ctx.listener.forwardX !== "undefined") {
              self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
            }
          } else {
            return or;
          }
          return self;
        };
        Howl.prototype.init = /* @__PURE__ */ (function(_super) {
          return function(o) {
            var self = this;
            self._orientation = o.orientation || [1, 0, 0];
            self._stereo = o.stereo || null;
            self._pos = o.pos || null;
            self._pannerAttr = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
            };
            self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
            self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
            self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
            return _super.call(this, o);
          };
        })(Howl.prototype.init);
        Howl.prototype.stereo = function(pan, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "stereo",
              action: function() {
                self.stereo(pan, id);
              }
            });
            return self;
          }
          var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
          if (typeof id === "undefined") {
            if (typeof pan === "number") {
              self._stereo = pan;
              self._pos = [pan, 0, 0];
            } else {
              return self._stereo;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof pan === "number") {
                sound._stereo = pan;
                sound._pos = [pan, 0, 0];
                if (sound._node) {
                  sound._pannerAttr.panningModel = "equalpower";
                  if (!sound._panner || !sound._panner.pan) {
                    setupPanner(sound, pannerType);
                  }
                  if (pannerType === "spatial") {
                    if (typeof sound._panner.positionX !== "undefined") {
                      sound._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                      sound._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                      sound._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                    } else {
                      sound._panner.setPosition(pan, 0, 0);
                    }
                  } else {
                    sound._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                  }
                }
                self._emit("stereo", sound._id);
              } else {
                return sound._stereo;
              }
            }
          }
          return self;
        };
        Howl.prototype.pos = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "pos",
              action: function() {
                self.pos(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? 0 : y;
          z = typeof z !== "number" ? -0.5 : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._pos = [x, y, z];
            } else {
              return self._pos;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._pos = [x, y, z];
                if (sound._node) {
                  if (!sound._panner || sound._panner.pan) {
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.positionX !== "undefined") {
                    sound._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setPosition(x, y, z);
                  }
                }
                self._emit("pos", sound._id);
              } else {
                return sound._pos;
              }
            }
          }
          return self;
        };
        Howl.prototype.orientation = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "orientation",
              action: function() {
                self.orientation(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? self._orientation[1] : y;
          z = typeof z !== "number" ? self._orientation[2] : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._orientation = [x, y, z];
            } else {
              return self._orientation;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._orientation = [x, y, z];
                if (sound._node) {
                  if (!sound._panner) {
                    if (!sound._pos) {
                      sound._pos = self._pos || [0, 0, -0.5];
                    }
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.orientationX !== "undefined") {
                    sound._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setOrientation(x, y, z);
                  }
                }
                self._emit("orientation", sound._id);
              } else {
                return sound._orientation;
              }
            }
          }
          return self;
        };
        Howl.prototype.pannerAttr = function() {
          var self = this;
          var args = arguments;
          var o, id, sound;
          if (!self._webAudio) {
            return self;
          }
          if (args.length === 0) {
            return self._pannerAttr;
          } else if (args.length === 1) {
            if (typeof args[0] === "object") {
              o = args[0];
              if (typeof id === "undefined") {
                if (!o.pannerAttr) {
                  o.pannerAttr = {
                    coneInnerAngle: o.coneInnerAngle,
                    coneOuterAngle: o.coneOuterAngle,
                    coneOuterGain: o.coneOuterGain,
                    distanceModel: o.distanceModel,
                    maxDistance: o.maxDistance,
                    refDistance: o.refDistance,
                    rolloffFactor: o.rolloffFactor,
                    panningModel: o.panningModel
                  };
                }
                self._pannerAttr = {
                  coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                  coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                  coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                  distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                  maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                  refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                  rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                  panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
                };
              }
            } else {
              sound = self._soundById(parseInt(args[0], 10));
              return sound ? sound._pannerAttr : self._pannerAttr;
            }
          } else if (args.length === 2) {
            o = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound = self._soundById(ids[i]);
            if (sound) {
              var pa = sound._pannerAttr;
              pa = {
                coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
                coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
                coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
                distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
                maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
                refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
                rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
                panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
              };
              var panner = sound._panner;
              if (!panner) {
                if (!sound._pos) {
                  sound._pos = self._pos || [0, 0, -0.5];
                }
                setupPanner(sound, "spatial");
                panner = sound._panner;
              }
              panner.coneInnerAngle = pa.coneInnerAngle;
              panner.coneOuterAngle = pa.coneOuterAngle;
              panner.coneOuterGain = pa.coneOuterGain;
              panner.distanceModel = pa.distanceModel;
              panner.maxDistance = pa.maxDistance;
              panner.refDistance = pa.refDistance;
              panner.rolloffFactor = pa.rolloffFactor;
              panner.panningModel = pa.panningModel;
            }
          }
          return self;
        };
        Sound.prototype.init = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            _super.call(this);
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            }
          };
        })(Sound.prototype.init);
        Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            } else if (self._panner) {
              self._panner.disconnect(0);
              self._panner = void 0;
              parent._refreshBuffer(self);
            }
            return _super.call(this);
          };
        })(Sound.prototype.reset);
        var setupPanner = function(sound, type) {
          type = type || "spatial";
          if (type === "spatial") {
            sound._panner = Howler.ctx.createPanner();
            sound._panner.coneInnerAngle = sound._pannerAttr.coneInnerAngle;
            sound._panner.coneOuterAngle = sound._pannerAttr.coneOuterAngle;
            sound._panner.coneOuterGain = sound._pannerAttr.coneOuterGain;
            sound._panner.distanceModel = sound._pannerAttr.distanceModel;
            sound._panner.maxDistance = sound._pannerAttr.maxDistance;
            sound._panner.refDistance = sound._pannerAttr.refDistance;
            sound._panner.rolloffFactor = sound._pannerAttr.rolloffFactor;
            sound._panner.panningModel = sound._pannerAttr.panningModel;
            if (typeof sound._panner.positionX !== "undefined") {
              sound._panner.positionX.setValueAtTime(sound._pos[0], Howler.ctx.currentTime);
              sound._panner.positionY.setValueAtTime(sound._pos[1], Howler.ctx.currentTime);
              sound._panner.positionZ.setValueAtTime(sound._pos[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setPosition(sound._pos[0], sound._pos[1], sound._pos[2]);
            }
            if (typeof sound._panner.orientationX !== "undefined") {
              sound._panner.orientationX.setValueAtTime(sound._orientation[0], Howler.ctx.currentTime);
              sound._panner.orientationY.setValueAtTime(sound._orientation[1], Howler.ctx.currentTime);
              sound._panner.orientationZ.setValueAtTime(sound._orientation[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setOrientation(sound._orientation[0], sound._orientation[1], sound._orientation[2]);
            }
          } else {
            sound._panner = Howler.ctx.createStereoPanner();
            sound._panner.pan.setValueAtTime(sound._stereo, Howler.ctx.currentTime);
          }
          sound._panner.connect(sound._node);
          if (!sound._paused) {
            sound._parent.pause(sound._id, true).play(sound._id, true);
          }
        };
      })();
    }
  });

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var SFX_FILES = {
    card_shuffle: { src: "assets/audio/card_shuffle.wav", volume: 0.56, pitchJitter: 0.04 },
    card_deal: { src: "assets/audio/card_deal.wav", volume: 0.48, pitchJitter: 0.08 },
    card_peek: { src: "assets/audio/card_peek.wav", volume: 0.58, pitchJitter: 0.05 },
    card_flip: { src: "assets/audio/card_flip.wav", volume: 0.55, pitchJitter: 0.06 },
    chip_clink: { src: "assets/audio/chip_clink.wav", volume: 0.56, pitchJitter: 0.08 },
    chip_stack: { src: "assets/audio/chip_stack.wav", volume: 0.64, pitchJitter: 0.06 },
    chip_pot_win: { src: "assets/audio/chip_pot_win.wav", volume: 0.65 },
    fold: { src: "assets/audio/fold.wav", volume: 0.52, pitchJitter: 0.05 },
    showdown_reveal: { src: "assets/audio/showdown_reveal.wav", volume: 0.52 },
    turn_chime: { src: "assets/audio/turn_chime.wav", volume: 0.36 },
    win_chime: { src: "assets/audio/win_chime.wav", volume: 0.58 },
    lose_tone: { src: "assets/audio/lose_tone.wav", volume: 0.42 },
    button_click: { src: "assets/audio/button_click.wav", volume: 0.36, pitchJitter: 0.04 }
  };
  var AudioManager = class {
    bgm = null;
    sfx = {};
    muted = false;
    unlocked = false;
    initialized = false;
    init(initialMuted) {
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
      if (this.initialized) return;
      this.initialized = true;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/lounge_bgm.mp3"],
        loop: true,
        volume: 0.24,
        preload: true
      });
      Object.keys(SFX_FILES).forEach((key) => {
        const cfg = SFX_FILES[key];
        this.sfx[key] = new import_howler.Howl({
          src: [cfg.src],
          volume: cfg.volume,
          preload: true
        });
      });
    }
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          import_howler.Howler.ctx.resume().catch(() => {
          });
        }
      } catch {
      }
      if (this.bgm && !this.bgm.playing()) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    play(name) {
      if (!this.unlocked || this.muted) return;
      const sound = this.sfx[name];
      if (!sound) return;
      try {
        const id = sound.play();
        const jitter = SFX_FILES[name].pitchJitter;
        if (jitter && typeof id === "number") {
          const rate = 1 + (Math.random() * 2 - 1) * jitter;
          sound.rate(rate, id);
        }
      } catch {
      }
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(this.muted);
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      if (!this.muted) {
        this.unlock();
        this.play("button_click");
      }
      return this.muted;
    }
  };

  // src/rules.ts
  var SUIT_PRIORITY = {
    spades: 4,
    hearts: 3,
    diamonds: 2,
    clubs: 1
  };
  var SUIT_SYMBOL = {
    spades: "\u2660",
    hearts: "\u2665",
    diamonds: "\u2666",
    clubs: "\u2663"
  };
  var SUIT_LABEL = {
    spades: "Spades",
    hearts: "Hearts",
    diamonds: "Diamonds",
    clubs: "Clubs"
  };
  var SUITS = ["spades", "hearts", "diamonds", "clubs"];
  var RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  function rankToLabel(rank) {
    switch (rank) {
      case 14:
        return "A";
      case 13:
        return "K";
      case 12:
        return "Q";
      case 11:
        return "J";
      default:
        return String(rank);
    }
  }
  function rankToFullName(rank) {
    switch (rank) {
      case 14:
        return "Ace";
      case 13:
        return "King";
      case 12:
        return "Queen";
      case 11:
        return "Jack";
      default:
        return String(rank);
    }
  }
  function createDeck() {
    const deck = [];
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        deck.push({ suit, rank, id: `${rank}_${suit}` });
      }
    }
    return deck;
  }
  function shuffleDeck(deck, rng = Math.random) {
    const copy = deck.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }
  function getHighestSuit(cards) {
    let best = cards[0].suit;
    for (let i = 1; i < cards.length; i++) {
      if (SUIT_PRIORITY[cards[i].suit] > SUIT_PRIORITY[best]) {
        best = cards[i].suit;
      }
    }
    return best;
  }
  function evaluateHand(cards) {
    if (cards.length !== 3) {
      throw new Error(`Expected 3 cards, got ${cards.length}`);
    }
    const sorted = cards.slice().sort((a, b) => {
      if (b.rank !== a.rank) return b.rank - a.rank;
      return SUIT_PRIORITY[b.suit] - SUIT_PRIORITY[a.suit];
    });
    const [c0, c1, c2] = sorted;
    const r0 = c0.rank;
    const r1 = c1.rank;
    const r2 = c2.rank;
    const isFlush = c0.suit === c1.suit && c1.suit === c2.suit;
    const isTrio = r0 === r1 && r1 === r2;
    let sequenceRank = 0;
    let isSequence = false;
    if (r0 === 14 && r1 === 13 && r2 === 12) {
      isSequence = true;
      sequenceRank = 15;
    } else if (r0 === 14 && r1 === 3 && r2 === 2) {
      isSequence = true;
      sequenceRank = 14;
    } else if (r0 - 1 === r1 && r1 - 1 === r2) {
      isSequence = true;
      sequenceRank = r0;
    }
    const sortedSuitsDesc = cards.map((c) => SUIT_PRIORITY[c.suit]).sort((a, b) => b - a);
    const highestSuit = getHighestSuit(cards);
    if (isTrio) {
      const strength2 = 0.94 + (r0 - 2) / 12 * 0.06;
      return {
        category: 6 /* Trio */,
        categoryName: "Trio",
        detailLabel: `Trio of ${rankToFullName(r0)}s`,
        rankValues: [r0],
        suitValues: sortedSuitsDesc,
        highestSuit,
        strength: strength2
      };
    }
    if (isSequence && isFlush) {
      const seqLabel = sequenceRank === 15 ? "A-K-Q" : sequenceRank === 14 ? "A-2-3" : `${rankToLabel(r0)}-${rankToLabel(r1)}-${rankToLabel(r2)}`;
      const strength2 = 0.86 + (sequenceRank - 4) / 11 * 0.08;
      return {
        category: 5 /* PureSequence */,
        categoryName: "Pure Sequence",
        detailLabel: `Pure Sequence (${seqLabel} ${SUIT_SYMBOL[c0.suit]})`,
        rankValues: [sequenceRank],
        suitValues: [SUIT_PRIORITY[c0.suit]],
        highestSuit: c0.suit,
        strength: strength2
      };
    }
    if (isSequence) {
      const seqLabel = sequenceRank === 15 ? "A-K-Q" : sequenceRank === 14 ? "A-2-3" : `${rankToLabel(r0)}-${rankToLabel(r1)}-${rankToLabel(r2)}`;
      const strength2 = 0.72 + (sequenceRank - 4) / 11 * 0.13;
      return {
        category: 4 /* Sequence */,
        categoryName: "Sequence",
        detailLabel: `Sequence (${seqLabel})`,
        rankValues: [sequenceRank],
        suitValues: [SUIT_PRIORITY[c0.suit], SUIT_PRIORITY[c1.suit], SUIT_PRIORITY[c2.suit]],
        highestSuit,
        strength: strength2
      };
    }
    if (isFlush) {
      const strength2 = 0.56 + (r0 - 5) / 9 * 0.15;
      return {
        category: 3 /* Color */,
        categoryName: "Color",
        detailLabel: `Color (${rankToLabel(r0)} High ${SUIT_SYMBOL[c0.suit]})`,
        rankValues: [r0, r1, r2],
        suitValues: [SUIT_PRIORITY[c0.suit]],
        highestSuit: c0.suit,
        strength: strength2
      };
    }
    if (r0 === r1 || r1 === r2) {
      const pairRank = r0 === r1 ? r0 : r1;
      const kicker = r0 === r1 ? r2 : r0;
      const pairCards = sorted.filter((c) => c.rank === pairRank);
      const kickerCard = sorted.find((c) => c.rank === kicker);
      const pairTopSuit = Math.max(SUIT_PRIORITY[pairCards[0].suit], SUIT_PRIORITY[pairCards[1].suit]);
      const strength2 = 0.32 + (pairRank - 2) / 12 * 0.22 + (kicker - 2) / 12 * 0.02;
      return {
        category: 2 /* Pair */,
        categoryName: "Pair",
        detailLabel: `Pair of ${rankToFullName(pairRank)}s`,
        rankValues: [pairRank, kicker],
        suitValues: [pairTopSuit, SUIT_PRIORITY[kickerCard.suit]],
        highestSuit: pairCards[0].suit,
        strength: strength2
      };
    }
    const strength = 0.05 + (r0 - 5) / 9 * 0.22 + (r1 - 3) / 10 * 0.04;
    return {
      category: 1 /* HighCard */,
      categoryName: "High Card",
      detailLabel: `${rankToFullName(r0)} High`,
      rankValues: [r0, r1, r2],
      suitValues: [SUIT_PRIORITY[c0.suit], SUIT_PRIORITY[c1.suit], SUIT_PRIORITY[c2.suit]],
      highestSuit,
      strength
    };
  }
  function compareHands(a, b) {
    if (a.category !== b.category) {
      return { winner: a.category > b.category ? 1 : -1, decidedBySuit: false, winningSuit: null };
    }
    const len = Math.max(a.rankValues.length, b.rankValues.length);
    for (let i = 0; i < len; i++) {
      const va = a.rankValues[i] ?? 0;
      const vb = b.rankValues[i] ?? 0;
      if (va !== vb) {
        return { winner: va > vb ? 1 : -1, decidedBySuit: false, winningSuit: null };
      }
    }
    const sLen = Math.max(a.suitValues.length, b.suitValues.length);
    for (let i = 0; i < sLen; i++) {
      const sa = a.suitValues[i] ?? 0;
      const sb = b.suitValues[i] ?? 0;
      if (sa !== sb) {
        const winner = sa > sb ? 1 : -1;
        const winSuit = winner === 1 ? a.highestSuit : b.highestSuit;
        return { winner, decidedBySuit: true, winningSuit: winSuit };
      }
    }
    return { winner: 0, decidedBySuit: false, winningSuit: null };
  }

  // src/ai.ts
  var PROFILES = {
    calculated: {
      blindMaxTurns: 1,
      blindRaiseChance: 0.12,
      foldThreshold: 0.27,
      raiseThreshold: 0.62,
      bluffChance: 0.08,
      showAggression: 0.45
    },
    bold: {
      blindMaxTurns: 3,
      blindRaiseChance: 0.34,
      foldThreshold: 0.19,
      raiseThreshold: 0.5,
      bluffChance: 0.22,
      showAggression: 0.6
    },
    tricky: {
      blindMaxTurns: 2,
      blindRaiseChance: 0.24,
      foldThreshold: 0.23,
      raiseThreshold: 0.56,
      bluffChance: 0.3,
      showAggression: 0.5
    },
    steady: {
      blindMaxTurns: 2,
      blindRaiseChance: 0.16,
      foldThreshold: 0.25,
      raiseThreshold: 0.58,
      bluffChance: 0.14,
      showAggression: 0.52
    }
  };
  function decideAIAction(seat, context) {
    const profile = PROFILES[seat.personality ?? "calculated"];
    const roll = Math.random();
    let peekFirst = false;
    if (!seat.isSeen) {
      const stakePressure = context.currentStake / Math.max(1, seat.chips);
      if (seat.blindTurns >= profile.blindMaxTurns || stakePressure > 0.18 || context.activePlayersCount === 2 && context.bettingRound >= 3 && roll < 0.65) {
        peekFirst = true;
      } else {
        if (context.activePlayersCount === 2 && context.bettingRound >= 4 && roll < 0.35) {
          return { peekFirst: false, action: "show" };
        }
        if (context.currentStake * 2 <= context.maxStake && seat.chips >= context.currentStake && roll < profile.blindRaiseChance) {
          return { peekFirst: false, action: "raise" };
        }
        return { peekFirst: false, action: "call" };
      }
    }
    const evalHand = evaluateHand(seat.cards);
    const s = evalHand.strength;
    const stakeRatio = context.currentStake / Math.max(1, seat.chips);
    if (context.activePlayersCount === 2) {
      const showChance = context.bettingRound >= 3 ? profile.showAggression + (s > 0.45 ? 0.25 : 0.05) : s > 0.35 && context.bettingRound >= 2 ? 0.28 : 0.08;
      if (context.pot >= 120 && roll < showChance) {
        return { peekFirst, action: "show" };
      }
    }
    if (context.canSideShow && context.bettingRound >= 2 && s >= 0.3 && s <= 0.68 && roll < 0.32) {
      return { peekFirst, action: "sideshow" };
    }
    if (s >= profile.raiseThreshold) {
      const canRaise = context.currentStake * 2 <= context.maxStake && seat.chips >= context.currentStake * 2;
      if (canRaise && roll < 0.58) {
        return { peekFirst, action: "raise" };
      }
      return { peekFirst, action: "call" };
    }
    if (s >= profile.foldThreshold) {
      if (stakeRatio > 0.38 && s < 0.4 && roll < 0.55) {
        return { peekFirst, action: "fold" };
      }
      const canRaise = context.currentStake * 2 <= context.maxStake && seat.chips >= context.currentStake * 2;
      if (canRaise && roll < profile.bluffChance * 0.5) {
        return { peekFirst, action: "raise" };
      }
      return { peekFirst, action: "call" };
    }
    if (roll < profile.bluffChance && stakeRatio < 0.2 && context.bettingRound <= 2) {
      return { peekFirst, action: "call" };
    }
    return { peekFirst, action: "fold" };
  }

  // src/platform.ts
  var STORAGE_KEY = "royal_flush_three_stats_v1";
  var DEFAULT_STATS = {
    schemaVersion: 1,
    bestBankroll: 1e3,
    handsWon: 0,
    handsPlayed: 0,
    muted: false
  };
  var memFallback = /* @__PURE__ */ new Map();
  function readLocalFallback(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      const raw = memFallback.get(key);
      return raw ? JSON.parse(raw) : null;
    }
  }
  function writeLocalFallback(key, value) {
    const serialized = JSON.stringify(value);
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
      memFallback.set(key, serialized);
    }
  }
  async function loadStats() {
    let raw = null;
    const storage = window.pillowfort?.storage;
    try {
      if (storage) {
        raw = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        raw = readLocalFallback(STORAGE_KEY);
      }
    } catch {
      raw = null;
    }
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_STATS };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      bestBankroll: typeof obj.bestBankroll === "number" && Number.isFinite(obj.bestBankroll) ? Math.max(0, obj.bestBankroll) : DEFAULT_STATS.bestBankroll,
      handsWon: typeof obj.handsWon === "number" && Number.isFinite(obj.handsWon) ? Math.max(0, obj.handsWon) : DEFAULT_STATS.handsWon,
      handsPlayed: typeof obj.handsPlayed === "number" && Number.isFinite(obj.handsPlayed) ? Math.max(0, obj.handsPlayed) : DEFAULT_STATS.handsPlayed,
      muted: typeof obj.muted === "boolean" ? obj.muted : DEFAULT_STATS.muted
    };
  }
  function saveStats(stats) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(STORAGE_KEY, stats).catch(() => {
      });
    } else {
      writeLocalFallback(STORAGE_KEY, stats);
    }
  }
  function registerAutoSave(getStats) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [STORAGE_KEY]: getStats()
        }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/game.ts
  var STARTING_CHIPS = 1e3;
  var ANTE_AMOUNT = 10;
  var INITIAL_STAKE = 20;
  var MAX_STAKE = 320;
  var POT_AUTO_SHOWDOWN_LIMIT = 2400;
  var PokerTableGame = class {
    renderer;
    audio;
    onUIChange;
    phase = "title";
    seats = [];
    pot = 0;
    displayPot = 0;
    potPulse = 0;
    currentStake = INITIAL_STAKE;
    activeSeat = 0;
    dealerSeat = 0;
    round = 0;
    bettingTurnsInRound = 0;
    lastActorSeat = -1;
    flyingChips = [];
    nextChipId = 1;
    dealingCards = [];
    showdown = null;
    pendingShowdownWinner = null;
    pendingShowdownResult = null;
    showdownStage = "none";
    sideShowBanner = null;
    sideShowTimer = 0;
    aiTimer = 0;
    aiTurnDuration = 1.25;
    pendingAIDecision = null;
    turnTransitionTimer = 0;
    phaseTimer = 0;
    peekPromptAlpha = 0;
    elapsed = 0;
    paused = false;
    statusMessage = "";
    lastEventMessage = "";
    stats = { ...DEFAULT_STATS };
    isTouchDevice = false;
    constructor(renderer, audio, onUIChange) {
      this.renderer = renderer;
      this.audio = audio;
      this.onUIChange = onUIChange;
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
      this.initSeats();
      this.hydrateStats();
    }
    async hydrateStats() {
      this.stats = await loadStats();
      this.audio.init(this.stats.muted);
      registerAutoSave(() => this.stats);
      this.emitUI();
    }
    createSeat(index, name, isHuman, avatarIndex, personality) {
      return {
        index,
        name,
        isHuman,
        avatarIndex,
        personality,
        chips: STARTING_CHIPS,
        cards: [],
        isSeen: false,
        isFolded: false,
        isOut: false,
        isAllIn: false,
        currentRoundBet: 0,
        lastAction: "",
        lastActionTimer: 0,
        lastActionAge: 0,
        blindTurns: 0,
        cardFlip: [0, 0, 0],
        cardFlipDelay: [0, 0, 0],
        cardLandAnim: [0, 0, 0],
        turnGlow: 0,
        foldFade: 0,
        displayChips: STARTING_CHIPS
      };
    }
    initSeats() {
      this.seats = [
        this.createSeat(0, "You", true, 0),
        this.createSeat(1, "Evelyn", false, 1, "calculated"),
        this.createSeat(2, "Marcus", false, 2, "bold"),
        this.createSeat(3, "Julian", false, 4, "steady"),
        this.createSeat(4, "Nadia", false, 3, "tricky")
      ];
    }
    setSeatAction(seat, label, duration) {
      seat.lastAction = label;
      seat.lastActionTimer = duration;
      seat.lastActionAge = 0;
    }
    startNewMatch() {
      this.audio.unlock();
      this.audio.play("button_click");
      this.initSeats();
      this.round = 0;
      this.dealerSeat = this.seats.length - 1;
      this.startNextRound();
    }
    rebuyPlayer() {
      this.audio.unlock();
      this.audio.play("chip_stack");
      const human = this.seats[0];
      human.chips = STARTING_CHIPS;
      human.displayChips = STARTING_CHIPS;
      human.isOut = false;
      if (this.seats.slice(1).every((s) => s.chips < ANTE_AMOUNT)) {
        this.seats.slice(1).forEach((s) => {
          s.chips = STARTING_CHIPS;
          s.displayChips = STARTING_CHIPS;
          s.isOut = false;
        });
      }
      this.startNextRound();
    }
    startNextRound() {
      this.audio.unlock();
      const human = this.seats[0];
      const activeOpponents = this.seats.slice(1).filter((s) => s.chips >= ANTE_AMOUNT);
      if (human.chips < ANTE_AMOUNT || activeOpponents.length === 0) {
        this.phase = "match_over";
        this.emitUI();
        return;
      }
      this.round += 1;
      this.pot = 0;
      this.displayPot = 0;
      this.potPulse = 0;
      this.currentStake = INITIAL_STAKE;
      this.bettingTurnsInRound = 0;
      this.lastActorSeat = -1;
      this.showdown = null;
      this.pendingShowdownWinner = null;
      this.pendingShowdownResult = null;
      this.showdownStage = "none";
      this.pendingAIDecision = null;
      this.turnTransitionTimer = 0;
      this.peekPromptAlpha = 0;
      this.sideShowBanner = null;
      this.sideShowTimer = 0;
      this.flyingChips = [];
      this.dealingCards = [];
      const seatCount = this.seats.length;
      for (let step = 1; step <= seatCount; step++) {
        const candidate = (this.dealerSeat + step) % seatCount;
        if (this.seats[candidate].chips >= ANTE_AMOUNT) {
          this.dealerSeat = candidate;
          break;
        }
      }
      const deck = shuffleDeck(createDeck());
      let deckIdx = 0;
      let anteSeatOrder = 0;
      for (const seat of this.seats) {
        seat.cards = [];
        seat.isSeen = false;
        seat.isFolded = false;
        seat.isAllIn = false;
        seat.currentRoundBet = 0;
        seat.lastAction = "";
        seat.lastActionTimer = 0;
        seat.lastActionAge = 0;
        seat.blindTurns = 0;
        seat.cardFlip = [0, 0, 0];
        seat.cardFlipDelay = [0, 0, 0];
        seat.cardLandAnim = [0, 0, 0];
        seat.turnGlow = 0;
        seat.displayChips = seat.chips;
        if (seat.chips < ANTE_AMOUNT) {
          seat.isOut = true;
          seat.isFolded = true;
          seat.foldFade = 1;
        } else {
          seat.isOut = false;
          seat.foldFade = 0;
          seat.chips -= ANTE_AMOUNT;
          seat.currentRoundBet += ANTE_AMOUNT;
          this.pot += ANTE_AMOUNT;
          this.setSeatAction(seat, `ANTE ${ANTE_AMOUNT}`, 1.65);
          this.spawnChipFlight(seat.index, "to_pot", ANTE_AMOUNT, anteSeatOrder * 0.08);
          anteSeatOrder += 1;
          seat.cards = [deck[deckIdx++], deck[deckIdx++], deck[deckIdx++]];
        }
      }
      this.audio.play("chip_clink");
      this.audio.play("card_shuffle");
      const dealStartDelay = 0.56;
      const cardStagger = 0.12;
      const cardFlightDuration = 0.42;
      let order = 0;
      for (let cardIdx = 0; cardIdx < 3; cardIdx++) {
        for (let step = 1; step <= seatCount; step++) {
          const sIdx = (this.dealerSeat + step) % seatCount;
          const seat = this.seats[sIdx];
          if (!seat.isOut) {
            this.dealingCards.push({
              seatIndex: sIdx,
              cardIndex: cardIdx,
              progress: 0,
              delay: dealStartDelay + order * cardStagger,
              duration: cardFlightDuration,
              arcHeight: 28 + order % 3 * 5,
              startRot: -0.42 + (order % 2 === 0 ? -0.08 : 0.08)
            });
            order += 1;
          }
        }
      }
      this.phase = "dealing";
      this.phaseTimer = dealStartDelay + Math.max(0, order - 1) * cardStagger + cardFlightDuration + 0.36;
      this.activeSeat = this.findNextActiveSeat(this.dealerSeat);
      this.lastEventMessage = `Ante ${ANTE_AMOUNT} posted \u2022 Dealing cards`;
      this.statusMessage = `Round ${this.round} \u2014 Dealing cards...`;
      this.emitUI();
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      this.stats.muted = muted;
      saveStats(this.stats);
      this.emitUI();
      return muted;
    }
    peekHumanCards() {
      this.audio.unlock();
      const human = this.seats[0];
      if (this.phase !== "betting" || human.isSeen || human.isFolded || human.isOut) return;
      human.isSeen = true;
      human.cardFlipDelay = [0, 0.11, 0.22];
      this.setSeatAction(human, "PEEKED", 1.8);
      this.lastEventMessage = "You peeked at your cards (now playing Seen)";
      this.audio.play("card_peek");
      this.emitUI();
    }
    humanBet(raise = false) {
      this.audio.unlock();
      if (this.phase !== "betting" || this.activeSeat !== 0 || this.turnTransitionTimer > 0) return;
      this.executeBetAction(0, raise);
    }
    humanFold() {
      this.audio.unlock();
      if (this.phase !== "betting" || this.activeSeat !== 0 || this.turnTransitionTimer > 0) return;
      this.executeFoldAction(0);
    }
    humanShow() {
      this.audio.unlock();
      if (this.phase !== "betting" || this.activeSeat !== 0 || this.turnTransitionTimer > 0) return;
      if (this.getActiveSeats().length !== 2) return;
      this.executeShowAction(0);
    }
    humanSideShow() {
      this.audio.unlock();
      if (this.phase !== "betting" || this.activeSeat !== 0 || this.turnTransitionTimer > 0) return;
      if (!this.canSeatRequestSideShow(0)) return;
      this.executeSideShowAction(0);
    }
    getCallCost(seat) {
      const raw = seat.isSeen ? this.currentStake : Math.max(ANTE_AMOUNT, Math.floor(this.currentStake / 2));
      return Math.min(seat.chips, raw);
    }
    getRaiseCost(seat) {
      const nextStake = Math.min(MAX_STAKE, this.currentStake * 2);
      const raw = seat.isSeen ? nextStake : Math.max(ANTE_AMOUNT, Math.floor(nextStake / 2));
      return Math.min(seat.chips, raw);
    }
    canSeatRaise(seat) {
      if (this.currentStake >= MAX_STAKE) return false;
      const nextStake = Math.min(MAX_STAKE, this.currentStake * 2);
      const required = seat.isSeen ? nextStake : Math.floor(nextStake / 2);
      return seat.chips >= required;
    }
    getPreviousActiveSeat(seatIndex) {
      const n = this.seats.length;
      for (let step = 1; step < n; step++) {
        const prev = (seatIndex - step + n) % n;
        const s = this.seats[prev];
        if (!s.isFolded && !s.isOut) return prev;
      }
      return -1;
    }
    canSeatRequestSideShow(seatIndex) {
      const active = this.getActiveSeats();
      if (active.length < 3) return false;
      const seat = this.seats[seatIndex];
      if (!seat.isSeen || seat.isFolded || seat.isOut) return false;
      const prevIdx = this.getPreviousActiveSeat(seatIndex);
      if (prevIdx < 0 || prevIdx === seatIndex) return false;
      return this.seats[prevIdx].isSeen;
    }
    executeBetAction(seatIndex, raise) {
      const seat = this.seats[seatIndex];
      const actuallyRaise = raise && this.canSeatRaise(seat);
      if (actuallyRaise) {
        this.currentStake = Math.min(MAX_STAKE, this.currentStake * 2);
      }
      const cost = this.getCallCost(seat);
      seat.chips -= cost;
      seat.currentRoundBet += cost;
      this.pot += cost;
      if (!seat.isSeen) seat.blindTurns += 1;
      if (seat.chips === 0) seat.isAllIn = true;
      const prefix = actuallyRaise ? "RAISE" : seat.isSeen ? "BET" : "BLIND";
      this.setSeatAction(seat, seat.isAllIn ? `ALL-IN ${cost}` : `${prefix} ${cost}`, 2.35);
      this.lastActorSeat = seatIndex;
      this.bettingTurnsInRound += 1;
      if (seat.isAllIn) {
        this.lastEventMessage = `${seat.name} went All-In (${cost})`;
      } else if (actuallyRaise) {
        this.lastEventMessage = `${seat.name} raised to ${cost}`;
      } else {
        this.lastEventMessage = seat.isSeen ? `${seat.name} bet ${cost}` : `${seat.name} bet ${cost} Blind`;
      }
      this.spawnChipFlight(seatIndex, "to_pot", cost);
      this.audio.play(actuallyRaise ? "chip_stack" : "chip_clink");
      const active = this.getActiveSeats();
      const nonAllIn = active.filter((s) => !s.isAllIn);
      if (this.pot >= POT_AUTO_SHOWDOWN_LIMIT || nonAllIn.length <= 1) {
        this.triggerShowdown();
        return;
      }
      this.scheduleNextTurn(seat.isHuman ? 0.65 : 0.95);
    }
    executeFoldAction(seatIndex) {
      const seat = this.seats[seatIndex];
      seat.isFolded = true;
      this.setSeatAction(seat, "FOLD", 2.3);
      this.lastEventMessage = `${seat.name} folded`;
      this.audio.play("fold");
      const active = this.getActiveSeats();
      if (active.length === 1) {
        this.awardByFold(active[0]);
        return;
      }
      this.scheduleNextTurn(seat.isHuman ? 0.6 : 0.88);
    }
    executeShowAction(seatIndex) {
      const seat = this.seats[seatIndex];
      const cost = this.getCallCost(seat);
      seat.chips -= cost;
      seat.currentRoundBet += cost;
      this.pot += cost;
      if (seat.chips === 0) seat.isAllIn = true;
      this.setSeatAction(seat, `SHOW ${cost}`, 2.6);
      this.lastEventMessage = `${seat.name} called Show (${cost})`;
      this.spawnChipFlight(seatIndex, "to_pot", cost);
      this.audio.play("chip_stack");
      this.triggerShowdown();
    }
    executeSideShowAction(seatIndex) {
      const challenger = this.seats[seatIndex];
      const targetIdx = this.getPreviousActiveSeat(seatIndex);
      if (targetIdx < 0) return;
      const target = this.seats[targetIdx];
      const cost = this.getCallCost(challenger);
      challenger.chips -= cost;
      challenger.currentRoundBet += cost;
      this.pot += cost;
      if (challenger.chips === 0) challenger.isAllIn = true;
      this.spawnChipFlight(seatIndex, "to_pot", cost);
      this.audio.play("chip_clink");
      const evalA = evaluateHand(challenger.cards);
      const evalB = evaluateHand(target.cards);
      const cmp = compareHands(evalA, evalB);
      const loser = cmp.winner >= 0 ? target : challenger;
      const winner = cmp.winner >= 0 ? challenger : target;
      loser.isFolded = true;
      this.setSeatAction(loser, "LOST SHOW", 2.6);
      this.setSeatAction(winner, "WON SHOW", 2.6);
      const tieNote = cmp.decidedBySuit && cmp.winningSuit ? ` (${SUIT_SYMBOL[cmp.winningSuit]} tie-break)` : "";
      this.sideShowBanner = `Side Show: ${winner.name} defeats ${loser.name}${tieNote}`;
      this.sideShowTimer = 2.6;
      this.lastEventMessage = this.sideShowBanner;
      this.audio.play("fold");
      const active = this.getActiveSeats();
      if (active.length === 1) {
        this.awardByFold(active[0]);
        return;
      }
      this.phase = "sideshow";
      this.phaseTimer = 2;
      this.statusMessage = this.sideShowBanner;
      this.emitUI();
    }
    awardByFold(winner) {
      const wonPot = this.pot;
      this.pendingShowdownWinner = winner;
      this.pendingShowdownResult = {
        winnerIndex: winner.index,
        winnerName: winner.name,
        potWon: wonPot,
        winningHand: null,
        wonByFold: true,
        wonBySuitTieBreaker: false,
        tieBreakerSuit: null,
        summaryText: `${winner.name} won ${wonPot.toLocaleString()} chips \u2014 all opponents folded`
      };
      this.phase = "showdown";
      this.showdownStage = "payout";
      this.phaseTimer = 0.68;
      this.turnTransitionTimer = 0;
      this.pendingAIDecision = null;
      this.emitUI();
    }
    triggerShowdown() {
      const active = this.getActiveSeats();
      if (active.length === 0) return;
      let bestSeat = active[0];
      let bestEval = evaluateHand(bestSeat.cards);
      let wonBySuitTieBreaker = false;
      let tieBreakerSuit = null;
      for (let i = 1; i < active.length; i++) {
        const candidate = active[i];
        const candEval = evaluateHand(candidate.cards);
        const cmp = compareHands(candEval, bestEval);
        if (cmp.winner === 1) {
          bestSeat = candidate;
          bestEval = candEval;
          wonBySuitTieBreaker = cmp.decidedBySuit;
          tieBreakerSuit = cmp.winningSuit;
        } else if (cmp.winner === -1 && cmp.decidedBySuit) {
          wonBySuitTieBreaker = true;
          tieBreakerSuit = cmp.winningSuit;
        }
      }
      const wonPot = this.pot;
      const tieClause = wonBySuitTieBreaker && tieBreakerSuit ? ` \u2022 Suit Tie-Breaker (${SUIT_SYMBOL[tieBreakerSuit]} ${SUIT_LABEL[tieBreakerSuit]})` : "";
      this.pendingShowdownWinner = bestSeat;
      this.pendingShowdownResult = {
        winnerIndex: bestSeat.index,
        winnerName: bestSeat.name,
        potWon: wonPot,
        winningHand: bestEval,
        wonByFold: false,
        wonBySuitTieBreaker,
        tieBreakerSuit,
        summaryText: `${bestSeat.name} won ${wonPot.toLocaleString()} chips with ${bestEval.detailLabel}${tieClause}`
      };
      let revealDelay = 0.45;
      let maxFlipEnd = 0.55;
      for (const s of active) {
        s.isSeen = true;
        const needsFlip = s.cardFlip[0] < 0.99 || s.cardFlip[1] < 0.99 || s.cardFlip[2] < 0.99;
        if (needsFlip) {
          s.cardFlipDelay = [revealDelay, revealDelay + 0.11, revealDelay + 0.22];
          maxFlipEnd = revealDelay + 0.22 + 0.48;
          revealDelay += 0.44;
        }
      }
      this.phase = "showdown";
      this.showdownStage = "revealing";
      this.phaseTimer = maxFlipEnd + 0.65;
      this.turnTransitionTimer = 0;
      this.pendingAIDecision = null;
      this.statusMessage = "Showdown \u2014 Revealing hands...";
      this.emitUI();
    }
    finalizeShowdownPayout() {
      const winner = this.pendingShowdownWinner;
      const result = this.pendingShowdownResult;
      if (!winner || !result) {
        this.phase = "round_over";
        this.showdownStage = "none";
        this.emitUI();
        return;
      }
      const wonPot = result.potWon;
      winner.chips += wonPot;
      this.setSeatAction(winner, `WON ${wonPot}`, 4.2);
      this.potPulse = 0.9;
      this.spawnChipFlight(winner.index, "from_pot", wonPot);
      this.renderer.spawnWinSparkles(winner.index);
      this.showdown = result;
      this.pendingShowdownWinner = null;
      this.pendingShowdownResult = null;
      this.showdownStage = "none";
      this.finishRoundStats(winner.index === 0);
      this.audio.play(winner.index === 0 ? "win_chime" : "lose_tone");
      this.phase = "round_over";
      this.lastEventMessage = result.summaryText;
      this.statusMessage = result.summaryText;
      this.emitUI();
    }
    finishRoundStats(playerWon) {
      this.stats.handsPlayed += 1;
      if (playerWon) this.stats.handsWon += 1;
      if (this.seats[0].chips > this.stats.bestBankroll) {
        this.stats.bestBankroll = this.seats[0].chips;
      }
      saveStats(this.stats);
    }
    scheduleNextTurn(delaySeconds) {
      this.turnTransitionTimer = delaySeconds;
      this.pendingAIDecision = null;
      this.emitUI();
    }
    advanceTurn() {
      const next = this.findNextActiveSeat(this.activeSeat);
      if (next < 0) {
        this.triggerShowdown();
        return;
      }
      this.activeSeat = next;
      this.pendingAIDecision = null;
      const seat = this.seats[next];
      if (seat.isHuman) {
        this.statusMessage = "Your turn";
        this.audio.play("turn_chime");
      } else {
        this.statusMessage = `${seat.name}'s turn`;
        this.aiTurnDuration = 1.15 + Math.random() * 0.42;
        this.aiTimer = this.aiTurnDuration;
      }
      this.emitUI();
    }
    findNextActiveSeat(fromIndex) {
      const n = this.seats.length;
      for (let step = 1; step <= n; step++) {
        const idx = (fromIndex + step) % n;
        const s = this.seats[idx];
        if (!s.isFolded && !s.isOut && !s.isAllIn) {
          return idx;
        }
      }
      return -1;
    }
    getActiveSeats() {
      return this.seats.filter((s) => !s.isFolded && !s.isOut);
    }
    spawnChipFlight(seatIndex, direction, amount, baseDelay = 0) {
      const seatPos = this.renderer.getSeatChipOrigin(seatIndex);
      const potPos = this.renderer.getPotPosition();
      const from = direction === "to_pot" ? seatPos : potPos;
      const to = direction === "to_pot" ? potPos : seatPos;
      const primaryDenom = amount >= 500 ? 3 : amount >= 100 ? 2 : amount >= 25 ? 1 : 0;
      const count = direction === "from_pot" ? 10 : amount >= 80 ? 4 : amount >= 25 ? 3 : 2;
      const stagger = direction === "from_pot" ? 0.055 : 0.075;
      const baseDur = direction === "from_pot" ? 0.72 : 0.56;
      for (let i = 0; i < count; i++) {
        const spreadFrac = count > 1 ? i / (count - 1) - 0.5 : 0;
        const denomIndex = direction === "from_pot" ? Math.max(0, Math.min(3, primaryDenom - i % 2)) : primaryDenom;
        this.flyingChips.push({
          id: this.nextChipId++,
          fromX: from.x + (Math.random() - 0.5) * 14,
          fromY: from.y + (Math.random() - 0.5) * 12,
          toX: to.x + (Math.random() - 0.5) * 20,
          toY: to.y + (Math.random() - 0.5) * 12,
          progress: 0,
          duration: baseDur + Math.random() * 0.1,
          denomIndex,
          delay: baseDelay + i * stagger,
          arcHeight: (direction === "from_pot" ? 46 : 36) + Math.random() * 14,
          curveOffset: spreadFrac * (direction === "from_pot" ? 52 : 28),
          toPot: direction === "to_pot"
        });
      }
    }
    goToTitle() {
      this.phase = "title";
      this.paused = false;
      this.emitUI();
    }
    setPaused(p) {
      this.paused = p;
    }
    tick(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      this.elapsed += clampedDt;
      this.renderer.updateParticles(clampedDt);
      const potDiff = this.pot - this.displayPot;
      if (Math.abs(potDiff) < 0.5) {
        this.displayPot = this.pot;
      } else {
        this.displayPot += potDiff * Math.min(1, clampedDt * 8.5);
      }
      if (this.potPulse > 0) {
        this.potPulse = Math.max(0, this.potPulse - clampedDt * 3.2);
      }
      const human = this.seats[0];
      const wantPeekPrompt = human && !human.isSeen && !human.isFolded && !human.isOut && this.phase === "betting" && this.dealingCards.length === 0;
      const peekTarget = wantPeekPrompt ? 1 : 0;
      this.peekPromptAlpha += (peekTarget - this.peekPromptAlpha) * Math.min(1, clampedDt * 7.5);
      if (Math.abs(this.peekPromptAlpha - peekTarget) < 0.01) {
        this.peekPromptAlpha = peekTarget;
      }
      for (const seat of this.seats) {
        if (seat.lastActionTimer > 0) {
          seat.lastActionTimer = Math.max(0, seat.lastActionTimer - clampedDt);
          seat.lastActionAge += clampedDt;
        }
        const isTurnActive = this.phase === "betting" && this.turnTransitionTimer <= 0 && this.activeSeat === seat.index && !seat.isFolded && !seat.isOut;
        const glowTarget = isTurnActive ? 1 : 0;
        const glowRate = isTurnActive ? 4.2 : 3.6;
        if (seat.turnGlow < glowTarget) {
          seat.turnGlow = Math.min(glowTarget, seat.turnGlow + clampedDt * glowRate);
        } else if (seat.turnGlow > glowTarget) {
          seat.turnGlow = Math.max(glowTarget, seat.turnGlow - clampedDt * glowRate);
        }
        const foldTarget = seat.isFolded || seat.isOut ? 1 : 0;
        if (seat.foldFade < foldTarget) {
          seat.foldFade = Math.min(foldTarget, seat.foldFade + clampedDt * 3.4);
        } else if (seat.foldFade > foldTarget) {
          seat.foldFade = Math.max(foldTarget, seat.foldFade - clampedDt * 4.5);
        }
        const chipDiff = seat.chips - seat.displayChips;
        if (Math.abs(chipDiff) < 0.5) {
          seat.displayChips = seat.chips;
        } else {
          seat.displayChips += chipDiff * Math.min(1, clampedDt * 8);
        }
        for (let c = 0; c < 3; c++) {
          if (seat.cardLandAnim[c] > 0) {
            seat.cardLandAnim[c] = Math.max(0, seat.cardLandAnim[c] - clampedDt * 4.2);
          }
        }
        const isRevealedShowdown = this.phase === "showdown" && this.showdownStage === "revealing" || this.phase === "round_over" && !this.showdown?.wonByFold;
        const shouldShowFace = seat.isHuman && seat.isSeen || isRevealedShowdown && !seat.isFolded && !seat.isOut;
        for (let c = 0; c < 3; c++) {
          const target = shouldShowFace ? 1 : 0;
          if (target === 1 && seat.cardFlipDelay[c] > 0) {
            const prevDelay = seat.cardFlipDelay[c];
            seat.cardFlipDelay[c] = Math.max(0, seat.cardFlipDelay[c] - clampedDt);
            if (prevDelay > 0 && seat.cardFlipDelay[c] === 0 && c === 0) {
              this.audio.play("card_flip");
            }
            continue;
          }
          const speed = 2.18;
          if (seat.cardFlip[c] < target) {
            seat.cardFlip[c] = Math.min(target, seat.cardFlip[c] + clampedDt * speed);
          } else if (seat.cardFlip[c] > target) {
            seat.cardFlip[c] = Math.max(target, seat.cardFlip[c] - clampedDt * speed);
          }
        }
      }
      let anyDealing = false;
      for (const anim of this.dealingCards) {
        if (anim.delay > 0) {
          const prev = anim.delay;
          anim.delay = Math.max(0, anim.delay - clampedDt);
          if (prev > 0 && anim.delay === 0) {
            this.audio.play("card_deal");
          }
          anyDealing = true;
        } else if (anim.progress < 1) {
          const prevProg = anim.progress;
          anim.progress = Math.min(1, anim.progress + clampedDt / anim.duration);
          if (prevProg < 1 && anim.progress >= 1) {
            const seat = this.seats[anim.seatIndex];
            if (seat) {
              seat.cardLandAnim[anim.cardIndex] = 1;
            }
          } else {
            anyDealing = true;
          }
        }
      }
      if (!anyDealing && this.dealingCards.length > 0) {
        this.dealingCards = [];
      }
      for (let i = this.flyingChips.length - 1; i >= 0; i--) {
        const c = this.flyingChips[i];
        if (c.delay > 0) {
          c.delay = Math.max(0, c.delay - clampedDt);
        } else {
          c.progress += clampedDt / c.duration;
          if (c.progress >= 1) {
            if (c.toPot) {
              this.potPulse = Math.max(this.potPulse, 0.72);
            }
            this.flyingChips.splice(i, 1);
          }
        }
      }
      if (this.sideShowTimer > 0) {
        this.sideShowTimer = Math.max(0, this.sideShowTimer - clampedDt);
        if (this.sideShowTimer === 0) {
          this.sideShowBanner = null;
        }
      }
      if (this.phase === "dealing") {
        this.phaseTimer -= clampedDt;
        if (this.phaseTimer <= 0) {
          this.phase = "betting";
          const seat = this.seats[this.activeSeat];
          if (seat.isHuman) {
            this.statusMessage = "Your turn";
            this.lastEventMessage = "Cards dealt \u2022 Play Blind (\xBD\xD7) or Peek";
            this.audio.play("turn_chime");
          } else {
            this.statusMessage = `${seat.name}'s turn`;
            this.lastEventMessage = `Cards dealt \u2022 ${seat.name} opens`;
            this.aiTurnDuration = 1.15;
            this.aiTimer = this.aiTurnDuration;
          }
          this.emitUI();
        }
      } else if (this.phase === "sideshow") {
        this.phaseTimer -= clampedDt;
        if (this.phaseTimer <= 0) {
          this.phase = "betting";
          this.advanceTurn();
        }
      } else if (this.phase === "showdown") {
        this.phaseTimer -= clampedDt;
        if (this.phaseTimer <= 0) {
          this.finalizeShowdownPayout();
        }
      } else if (this.phase === "betting") {
        if (this.turnTransitionTimer > 0) {
          this.turnTransitionTimer = Math.max(0, this.turnTransitionTimer - clampedDt);
          if (this.turnTransitionTimer === 0) {
            this.advanceTurn();
          }
        } else {
          const seat = this.seats[this.activeSeat];
          if (seat && !seat.isHuman) {
            this.aiTimer -= clampedDt;
            if (this.aiTimer <= 0) {
              this.runAITurn(seat);
            }
          }
        }
      }
    }
    runAITurn(seat) {
      const active = this.getActiveSeats();
      const decision = this.pendingAIDecision ?? decideAIAction(seat, {
        currentStake: this.currentStake,
        maxStake: MAX_STAKE,
        pot: this.pot,
        activePlayersCount: active.length,
        canSideShow: this.canSeatRequestSideShow(seat.index),
        bettingRound: Math.floor(this.bettingTurnsInRound / Math.max(1, active.length)) + 1
      });
      if (decision.peekFirst && !seat.isSeen) {
        seat.isSeen = true;
        this.setSeatAction(seat, "PEEKED", 1.7);
        this.lastEventMessage = `${seat.name} peeked at their cards`;
        this.audio.play("card_peek");
        this.pendingAIDecision = { ...decision, peekFirst: false };
        this.aiTurnDuration = 0.85;
        this.aiTimer = this.aiTurnDuration;
        this.emitUI();
        return;
      }
      this.pendingAIDecision = null;
      switch (decision.action) {
        case "fold":
          this.executeFoldAction(seat.index);
          break;
        case "raise":
          this.executeBetAction(seat.index, true);
          break;
        case "show":
          if (active.length === 2) {
            this.executeShowAction(seat.index);
          } else {
            this.executeBetAction(seat.index, false);
          }
          break;
        case "sideshow":
          if (this.canSeatRequestSideShow(seat.index)) {
            this.executeSideShowAction(seat.index);
          } else {
            this.executeBetAction(seat.index, false);
          }
          break;
        case "call":
        default:
          this.executeBetAction(seat.index, false);
          break;
      }
    }
    render() {
      const activeSeatObj = this.seats[this.activeSeat];
      const turnTransitioning = this.turnTransitionTimer > 0;
      const turnProgress = this.phase === "betting" && !turnTransitioning && activeSeatObj && !activeSeatObj.isHuman ? Math.max(0, Math.min(1, 1 - this.aiTimer / Math.max(0.1, this.aiTurnDuration))) : -1;
      const state = {
        phase: this.phase,
        seats: this.seats,
        pot: this.pot,
        displayPot: this.displayPot,
        potPulse: this.potPulse,
        currentStake: this.currentStake,
        activeSeat: this.activeSeat,
        dealerSeat: this.dealerSeat,
        round: this.round,
        flyingChips: this.flyingChips,
        dealingCards: this.dealingCards,
        showdown: this.showdown,
        sideShowBanner: this.sideShowBanner,
        lastEventMessage: this.lastEventMessage,
        elapsed: this.elapsed,
        isTouchDevice: this.isTouchDevice,
        turnProgress,
        turnTransitioning,
        peekPromptAlpha: this.peekPromptAlpha
      };
      this.renderer.render(state);
    }
    getUIState() {
      const human = this.seats[0];
      const activeSeatObj = this.seats[this.activeSeat];
      const isPlayerTurn = this.phase === "betting" && this.turnTransitionTimer <= 0 && this.activeSeat === 0 && !human.isFolded && !human.isOut;
      const activeCount = this.getActiveSeats().length;
      const betCost = this.getCallCost(human);
      const raiseCost = this.getRaiseCost(human);
      const handEval = human.cards.length === 3 && (human.isSeen || this.phase === "round_over") ? evaluateHand(human.cards) : null;
      return {
        phase: this.phase,
        round: this.round,
        pot: this.pot,
        currentStake: this.currentStake,
        playerChips: human.chips,
        playerIsSeen: human.isSeen,
        playerIsFolded: human.isFolded,
        playerHandLabel: handEval ? handEval.detailLabel : human.isSeen ? "" : "Blind (\xBD\xD7)",
        isPlayerTurn,
        activeSeatName: activeSeatObj?.name ?? "You",
        lastEventMessage: this.lastEventMessage,
        canPeek: this.phase === "betting" && !human.isSeen && !human.isFolded && !human.isOut,
        canBet: isPlayerTurn && human.chips > 0,
        betCost,
        betLabel: human.isSeen ? "Bet" : "Blind",
        canRaise: isPlayerTurn && this.canSeatRaise(human),
        raiseCost,
        canFold: isPlayerTurn,
        canShow: isPlayerTurn && activeCount === 2,
        showCost: betCost,
        canSideShow: isPlayerTurn && this.canSeatRequestSideShow(0),
        sideShowCost: betCost,
        showdown: this.showdown,
        playerBusted: human.chips < ANTE_AMOUNT,
        allOpponentsBusted: this.seats.slice(1).every((s) => s.chips < ANTE_AMOUNT),
        statusMessage: this.statusMessage,
        stats: { ...this.stats }
      };
    }
    getSnapshot() {
      const human = this.seats[0];
      const handName = human.cards.length === 3 && (human.isSeen || this.phase === "round_over") ? evaluateHand(human.cards).categoryName : "Blind";
      const screen = this.phase === "title" ? "title" : this.phase === "match_over" ? "gameover" : "playing";
      return {
        screen,
        phase: this.phase,
        round: this.round,
        pot: this.pot,
        currentStake: this.currentStake,
        score: human.chips,
        lives: human.chips >= ANTE_AMOUNT ? 1 : 0,
        activeSeat: this.activeSeat,
        dealerSeat: this.dealerSeat,
        player: {
          chips: human.chips,
          isSeen: human.isSeen,
          isFolded: human.isFolded,
          handName
        },
        seats: this.seats.map((s) => ({
          name: s.name,
          chips: s.chips,
          isSeen: s.isSeen,
          isFolded: s.isFolded,
          isOut: s.isOut
        })),
        lastWinner: this.showdown?.winnerName ?? ""
      };
    }
    emitUI() {
      this.onUIChange(this.getUIState());
    }
  };

  // src/renderer.ts
  function easeOutCubic(t) {
    const c = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - c, 3);
  }
  function easeInOutCubic(t) {
    const c = Math.max(0, Math.min(1, t));
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  }
  function easeOutBack(t) {
    const c = Math.max(0, Math.min(1, t));
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
  }
  function easeOutQuad(t) {
    const c = Math.max(0, Math.min(1, t));
    return 1 - (1 - c) * (1 - c);
  }
  var CARD_BACK_SRC = { x: 4, y: 83, w: 248, h: 345 };
  var UI_FONT = '"Avenir Next", "Segoe UI", "Roboto", "Helvetica Neue", "Liberation Sans", sans-serif';
  var DISPLAY_FONT = '"Spectral", Georgia, serif';
  var TableRenderer = class {
    canvas;
    ctx;
    assets = {
      feltMatte: null,
      cardBack: null,
      chips: null,
      avatars: null,
      avatarExtra: null
    };
    feltPattern = null;
    width = 390;
    height = 844;
    dpr = 1;
    seatAnchors = [];
    potPos = { x: 195, y: 420 };
    potMaxW = 144;
    potCaptionY = 510;
    deckPos = { x: 195, y: 360 };
    showDeckStub = false;
    isPortrait = true;
    isCompact = true;
    sparkles = [];
    playerCardRect = { x: 0, y: 0, w: 0, h: 0 };
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context");
      }
      this.ctx = ctx;
      this.resize();
    }
    async loadAssets() {
      const loadImg = (src) => new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });
      const [feltMatte, cardBack, chips, avatars, avatarExtra] = await Promise.all([
        loadImg("assets/backgrounds/felt_matte.png"),
        loadImg("assets/sprites/card_back.png"),
        loadImg("assets/sprites/chips_4x1.png"),
        loadImg("assets/sprites/avatars_4x1.png"),
        loadImg("assets/sprites/avatar_julian.png")
      ]);
      this.assets = { feltMatte, cardBack, chips, avatars, avatarExtra };
      if (feltMatte) {
        this.feltPattern = this.ctx.createPattern(feltMatte, "repeat");
      }
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || window.innerWidth));
      const h = Math.max(240, Math.round(rect.height || window.innerHeight));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = w;
      this.height = h;
      this.canvas.width = Math.round(w * this.dpr);
      this.canvas.height = Math.round(h * this.dpr);
      this.computeLayout();
    }
    computeLayout() {
      const w = this.width;
      const h = this.height;
      const portrait = h > w * 1.02;
      const compact = h < 500 || w < 700;
      this.isPortrait = portrait;
      this.isCompact = compact;
      const cx = w * 0.5;
      if (portrait) {
        const topSafe = Math.max(52, Math.min(64, h * 0.065));
        const bottomDockH2 = Math.max(82, Math.min(94, h * 0.11));
        const playTop = topSafe + 4;
        const playBot = h - bottomDockH2;
        const playH2 = Math.max(400, playBot - playTop);
        const vScale = Math.max(0.76, Math.min(1.04, playH2 / 660));
        const outerPad = Math.max(8, Math.round(w * 0.022));
        const botPodW2 = Math.min(114, Math.max(92, Math.floor(w * 0.268)));
        const botAvatarR = Math.round(15 * vScale);
        const botInfoH2 = Math.round(72 * vScale);
        const botCardScale = Math.min(0.49, Math.max(0.38, botPodW2 / 214 * vScale));
        const botCardW = 68 * botCardScale;
        const botCardH = 96 * botCardScale;
        const botTrayH2 = Math.round(botCardH + 12 * vScale);
        const botStatusH2 = Math.round(25 * vScale);
        const botPodH2 = botInfoH2 + botTrayH2 + botStatusH2;
        const botCardSpacing2 = Math.max(14, Math.min(25 * botCardScale, (botPodW2 - botCardW - 14) * 0.5));
        const topGap2 = Math.max(14, Math.min(28, Math.round(w * 0.052)));
        const topOffsetX2 = (botPodW2 + topGap2) * 0.5;
        const topPodY2 = playTop + botPodH2 * 0.5 + 8;
        const huPodW2 = Math.min(376, w - outerPad * 2);
        const huCardScale2 = Math.min(0.84, Math.max(0.64, huPodW2 / 445 * vScale));
        const huCardW2 = 68 * huCardScale2;
        const huCardH2 = 96 * huCardScale2;
        const huPodH2 = Math.max(Math.round(huCardH2 + 34 * vScale), Math.round(108 * vScale));
        const huSplitX2 = Math.round(huPodW2 * 0.48);
        const huAvatarR2 = Math.round(19 * vScale);
        const huPodY2 = playBot - huPodH2 * 0.5 - Math.round(8 * vScale);
        const topBottom = topPodY2 + botPodH2 * 0.5;
        const huTop = huPodY2 - huPodH2 * 0.5;
        const midBandH = Math.max(170, huTop - topBottom);
        const midCenterY2 = topBottom + midBandH * 0.45;
        const sideCenterX2 = outerPad + botPodW2 * 0.5;
        const sidePodY2 = midCenterY2;
        const centerOpenW = w - 2 * (outerPad + botPodW2);
        this.potMaxW = Math.min(156, Math.max(114, centerOpenW - 14));
        this.potPos = { x: cx, y: midCenterY2 };
        this.potCaptionY = Math.min(
          huTop - Math.round(22 * vScale),
          sidePodY2 + botPodH2 * 0.5 + Math.round(24 * vScale)
        );
        this.deckPos = { x: cx, y: midCenterY2 };
        this.showDeckStub = false;
        const huLeftX2 = cx - huPodW2 * 0.5;
        const huRightTrayCenterX = huLeftX2 + huSplitX2 + (huPodW2 - huSplitX2) * 0.5;
        const huCardSpacing = Math.min(44 * huCardScale2, (huPodW2 - huSplitX2 - huCardW2 - 18) * 0.5);
        const makeBotAnchor2 = (podX, podY) => ({
          podX,
          podY,
          podW: botPodW2,
          podH: botPodH2,
          layout: "side-vertical",
          splitPos: botInfoH2,
          statusH: botStatusH2,
          cardsX: podX,
          cardsY: podY - botPodH2 * 0.5 + botInfoH2 + botTrayH2 * 0.5,
          cardW: botCardW,
          cardH: botCardH,
          cardScale: botCardScale,
          cardSpacing: botCardSpacing2,
          avatarR: botAvatarR
        });
        this.seatAnchors = [
          {
            // 0: You (Bottom Unified Horizontal Pod)
            podX: cx,
            podY: huPodY2,
            podW: huPodW2,
            podH: huPodH2,
            layout: "horizontal",
            splitPos: huSplitX2,
            cardsX: huRightTrayCenterX,
            cardsY: huPodY2 - 4,
            cardW: huCardW2,
            cardH: huCardH2,
            cardScale: huCardScale2,
            cardSpacing: Math.max(24, huCardSpacing),
            avatarR: huAvatarR2
          },
          // 1: Evelyn (Mid-Left Vertical Stack Pod)
          makeBotAnchor2(sideCenterX2, sidePodY2),
          // 2: Marcus (Top-Left-of-Center Vertical Stack Pod)
          makeBotAnchor2(cx - topOffsetX2, topPodY2),
          // 3: Julian (Top-Right-of-Center Vertical Stack Pod)
          makeBotAnchor2(cx + topOffsetX2, topPodY2),
          // 4: Nadia (Mid-Right Vertical Stack Pod)
          makeBotAnchor2(w - sideCenterX2, sidePodY2)
        ];
        return;
      }
      const isShort = h < 460;
      const bottomDockH = isShort ? 66 : 88;
      const playH = h - bottomDockH;
      const aiCardScale = isShort ? Math.min(0.38, h / 960) : Math.min(0.56, Math.min(w / 1280, h / 720) * 0.62);
      const aiCardW = 68 * aiCardScale;
      const aiCardH = 96 * aiCardScale;
      const aiAvatarR = isShort ? 11 : 17;
      const botPodW = isShort ? 110 : Math.min(144, Math.max(122, Math.floor(w * 0.125)));
      const botInfoH = isShort ? 52 : 80;
      const botTrayH = Math.round(aiCardH + (isShort ? 10 : 14));
      const botStatusH = isShort ? 20 : 28;
      const botPodH = botInfoH + botTrayH + botStatusH;
      const botCardSpacing = Math.max(14, Math.min(25 * aiCardScale, (botPodW - aiCardW - 14) * 0.5));
      const topGap = isShort ? 24 : Math.max(28, Math.min(64, Math.round(w * 0.048)));
      const topOffsetX = (botPodW + topGap) * 0.5;
      const topPodY = (isShort ? 8 : 14) + botPodH * 0.5;
      const huCardScale = isShort ? Math.min(0.56, h / 650) : Math.min(0.9, Math.min(w / 1280, h / 720) * 0.94);
      const huCardW = 68 * huCardScale;
      const huCardH = 96 * huCardScale;
      const huAvatarR = isShort ? 15 : 22;
      const huInfoW = isShort ? 172 : 214;
      const huCardsW = isShort ? 142 : 214;
      const huPodW = Math.min(w - 28, huInfoW + huCardsW);
      const huPodH = Math.max(Math.round(huCardH + (isShort ? 18 : 26)), isShort ? 70 : 108);
      const huPodY = playH - huPodH * 0.5 - (isShort ? 4 : 10);
      const potTop = topPodY + botPodH * 0.5;
      const potBot = huPodY - huPodH * 0.5;
      const midCenterY = potTop + (potBot - potTop) * 0.48;
      const sideCenterX = Math.max(botPodW * 0.5 + 14, Math.min(w * 0.13, 152));
      const sidePodY = Math.max(
        botPodH * 0.5 + 14,
        Math.min(playH - botPodH * 0.5 - 10, midCenterY)
      );
      this.potMaxW = isShort ? 150 : 186;
      this.potPos = { x: cx, y: midCenterY };
      this.potCaptionY = isShort ? Math.min(potBot - 12, midCenterY + 56) : Math.min(potBot - 20, midCenterY + 102);
      this.showDeckStub = w >= 1040 && !isShort;
      this.deckPos = {
        x: cx - 170,
        y: this.potPos.y
      };
      const huLeftX = cx - huPodW * 0.5;
      const huSplitX = Math.round(huPodW * (huInfoW / (huInfoW + huCardsW)));
      const makeBotAnchor = (podX, podY) => ({
        podX,
        podY,
        podW: botPodW,
        podH: botPodH,
        layout: "side-vertical",
        splitPos: botInfoH,
        statusH: botStatusH,
        cardsX: podX,
        cardsY: podY - botPodH * 0.5 + botInfoH + botTrayH * 0.5,
        cardW: aiCardW,
        cardH: aiCardH,
        cardScale: aiCardScale,
        cardSpacing: botCardSpacing,
        avatarR: aiAvatarR
      });
      this.seatAnchors = [
        {
          // 0: You
          podX: cx,
          podY: huPodY,
          podW: huPodW,
          podH: huPodH,
          layout: "horizontal",
          splitPos: huSplitX,
          cardsX: huLeftX + huSplitX + (huPodW - huSplitX) * 0.5,
          cardsY: huPodY - (isShort ? 2 : 3),
          cardW: huCardW,
          cardH: huCardH,
          cardScale: huCardScale,
          cardSpacing: Math.min(46 * huCardScale, (huPodW - huSplitX - huCardW - 18) * 0.5),
          avatarR: huAvatarR
        },
        // 1: Evelyn (Left Vertical Stack Pod)
        makeBotAnchor(sideCenterX, sidePodY),
        // 2: Marcus (Top-Left-of-Center Vertical Stack Pod)
        makeBotAnchor(cx - topOffsetX, topPodY),
        // 3: Julian (Top-Right-of-Center Vertical Stack Pod)
        makeBotAnchor(cx + topOffsetX, topPodY),
        // 4: Nadia (Right Vertical Stack Pod)
        makeBotAnchor(w - sideCenterX, sidePodY)
      ];
    }
    getSeatChipOrigin(seatIndex) {
      const a = this.seatAnchors[seatIndex] ?? this.seatAnchors[0];
      return { x: a.podX, y: a.podY };
    }
    getPotPosition() {
      return { ...this.potPos };
    }
    spawnWinSparkles(seatIndex) {
      const anchor = this.seatAnchors[seatIndex];
      if (!anchor) return;
      for (let i = 0; i < 36; i++) {
        const angle = Math.PI * 2 * i / 36 + Math.random() * 0.3;
        const speed = 45 + Math.random() * 145;
        this.sparkles.push({
          x: anchor.cardsX + (Math.random() - 0.5) * 70,
          y: anchor.cardsY + (Math.random() - 0.5) * 36,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 30,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.65,
          size: 2.5 + Math.random() * 4,
          hue: 40 + Math.random() * 16
        });
      }
    }
    updateParticles(dt) {
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          this.sparkles.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 120 * dt;
        s.vx *= 0.985;
      }
    }
    isPointOnPlayerCards(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const r = this.playerCardRect;
      return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    }
    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackground(ctx, state.elapsed);
      if (state.phase !== "title") {
        this.drawCenterPot(ctx, state);
        if (this.showDeckStub) {
          this.drawDeckStub(ctx, state);
        }
        this.drawSeats(ctx, state);
        this.drawDealingCards(ctx, state);
        this.drawFlyingChips(ctx, state.flyingChips);
        this.drawSparkles(ctx);
      } else {
        this.drawTitleTableProps(ctx, state.elapsed);
      }
      ctx.restore();
    }
    drawBackground(ctx, elapsed) {
      const w = this.width;
      const h = this.height;
      if (this.feltPattern) {
        ctx.save();
        ctx.fillStyle = this.feltPattern;
        const scale = 0.5;
        ctx.scale(scale, scale);
        ctx.fillRect(0, 0, w / scale, h / scale);
        ctx.restore();
      } else {
        const baseGrad = ctx.createRadialGradient(
          w * 0.5,
          h * 0.45,
          30,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.72
        );
        baseGrad.addColorStop(0, "#13603e");
        baseGrad.addColorStop(0.65, "#0d4a30");
        baseGrad.addColorStop(1, "#083321");
        ctx.fillStyle = baseGrad;
        ctx.fillRect(0, 0, w, h);
      }
      const pulse = 0.055 + Math.sin(elapsed * 1) * 0.012;
      const spot = ctx.createRadialGradient(
        this.potPos.x,
        this.potPos.y,
        12,
        this.potPos.x,
        this.potPos.y,
        Math.max(w, h) * 0.52
      );
      spot.addColorStop(0, `rgba(116, 224, 168, ${pulse.toFixed(3)})`);
      spot.addColorStop(0.6, "rgba(18, 96, 62, 0.04)");
      spot.addColorStop(1, "rgba(4, 22, 14, 0.34)");
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, w, h);
      const vig = ctx.createRadialGradient(
        w * 0.5,
        h * 0.48,
        Math.min(w, h) * 0.38,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.78
      );
      vig.addColorStop(0, "rgba(0, 0, 0, 0)");
      vig.addColorStop(1, "rgba(3, 18, 12, 0.42)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
    drawTitleTableProps(ctx, elapsed) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.54;
      const fanCards = [
        { suit: "spades", rank: 14, id: "t1" },
        { suit: "spades", rank: 13, id: "t2" },
        { suit: "spades", rank: 12, id: "t3" }
      ];
      const scale = Math.min(1, Math.min(this.width, this.height) / 520);
      const bob = Math.sin(elapsed * 1.4) * 3.5;
      fanCards.forEach((card, idx) => {
        const offset = idx - 1;
        ctx.save();
        ctx.translate(cx + offset * 48 * scale, cy + 95 * scale + Math.abs(offset) * 7 + bob);
        ctx.rotate(offset * 0.13);
        this.drawSingleCard(ctx, card, 1, 72 * scale, 102 * scale, false);
        ctx.restore();
      });
      this.drawChipStackVisual(ctx, cx - 135 * scale, cy + 88 * scale, 4, 2, 30 * scale);
      this.drawChipStackVisual(ctx, cx + 135 * scale, cy + 92 * scale, 5, 0, 30 * scale);
    }
    drawDeckStub(ctx, state) {
      if (state.phase === "title") return;
      const cw = 40;
      const ch = cw * 1.4;
      const x = this.deckPos.x;
      const y = this.deckPos.y;
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(x - i * 1.5, y - i * 2);
        this.drawCardBack(ctx, cw, ch);
        ctx.restore();
      }
    }
    drawCenterPot(ctx, state) {
      const { x, y } = this.potPos;
      const isShortLand = !this.isPortrait && this.height < 460;
      const compact = this.isCompact || this.isPortrait;
      const plaqueW = Math.min(this.potMaxW, compact ? 148 : 182);
      const plaqueH = isShortLand ? 78 : compact ? 104 : 118;
      const chipSize = isShortLand ? 18 : compact ? 21 : 26;
      const px = x - plaqueW * 0.5;
      const py = y - plaqueH * 0.5 - (isShortLand ? 10 : 14);
      const pulseScale = 1 + easeOutQuad(state.potPulse) * 0.045;
      const shownPot = Math.max(0, Math.round(state.displayPot));
      const ringRx = plaqueW * 0.5 + (compact ? 10 : 18);
      const ringRy = plaqueH * 0.5 + (isShortLand ? 20 : 30);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x, y + (isShortLand ? 2 : 6), ringRx, ringRy, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(5, 24, 15, 0.24)";
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(226, 190, 106, 0.22)";
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(x, py + plaqueH * 0.5);
      ctx.scale(pulseScale, pulseScale);
      ctx.translate(-x, -(py + plaqueH * 0.5));
      this.roundRectPath(ctx, px, py, plaqueW, plaqueH, 14);
      const plaqueGrad = ctx.createLinearGradient(px, py, px, py + plaqueH);
      plaqueGrad.addColorStop(0, "rgba(8, 30, 20, 0.94)");
      plaqueGrad.addColorStop(1, "rgba(5, 19, 13, 0.95)");
      ctx.fillStyle = plaqueGrad;
      ctx.fill();
      ctx.lineWidth = 1.4 + state.potPulse * 0.9;
      ctx.strokeStyle = `rgba(246, 208, 112, ${(0.65 + state.potPulse * 0.35).toFixed(3)})`;
      if (state.potPulse > 0.05) {
        ctx.shadowColor = `rgba(246, 208, 112, ${(state.potPulse * 0.45).toFixed(3)})`;
        ctx.shadowBlur = 14 * state.potPulse;
      }
      ctx.stroke();
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#d7c38a";
      ctx.font = `700 ${isShortLand ? 9.5 : compact ? 10.5 : 11.5}px ${UI_FONT}`;
      ctx.fillText(
        `ROUND ${state.round}`,
        x,
        py + plaqueH * 0.16,
        plaqueW - 14
      );
      ctx.fillStyle = "#f5dc93";
      ctx.font = `700 ${isShortLand ? 10.5 : compact ? 11.5 : 12.5}px ${UI_FONT}`;
      ctx.fillText(
        `STAKE ${state.currentStake.toLocaleString()}`,
        x,
        py + plaqueH * 0.34,
        plaqueW - 14
      );
      const divY = py + plaqueH * 0.48;
      ctx.strokeStyle = "rgba(226, 190, 106, 0.24)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px + 14, divY);
      ctx.lineTo(px + plaqueW - 14, divY);
      ctx.stroke();
      ctx.fillStyle = "#b9d4c4";
      ctx.font = `700 ${isShortLand ? 9 : compact ? 10 : 11}px ${UI_FONT}`;
      ctx.fillText("POT", x, py + plaqueH * 0.62, plaqueW - 14);
      ctx.fillStyle = "#ffffff";
      ctx.font = `800 ${isShortLand ? 20 : compact ? 24 : 28}px ${UI_FONT}`;
      ctx.fillText(
        shownPot.toLocaleString(),
        x,
        py + plaqueH * 0.83,
        plaqueW - 12
      );
      ctx.restore();
      const denoms = [
        { value: 500, idx: 3 },
        { value: 100, idx: 2 },
        { value: 25, idx: 1 },
        { value: 10, idx: 0 }
      ];
      let rem = state.pot;
      const stacks = [];
      for (const d of denoms) {
        const cnt = Math.min(5, Math.floor(rem / d.value));
        if (cnt > 0) {
          stacks.push({ idx: d.idx, count: cnt });
          rem -= cnt * d.value;
        }
      }
      if (stacks.length === 0 && state.pot > 0) {
        stacks.push({ idx: 0, count: 1 });
      }
      const totalW = stacks.length * (chipSize * 0.94);
      const startX = x - totalW * 0.5 + chipSize * 0.47;
      const chipBaseY = py + plaqueH + (isShortLand ? 16 : compact ? 22 : 26);
      stacks.forEach((st, i) => {
        this.drawChipStackVisual(
          ctx,
          startX + i * (chipSize * 0.94),
          chipBaseY,
          st.count,
          st.idx,
          chipSize
        );
      });
      const caption = state.sideShowBanner || (state.phase !== "round_over" ? state.lastEventMessage : "");
      if (caption) {
        const capY = Math.max(chipBaseY + (isShortLand ? 18 : 24), this.potCaptionY);
        ctx.save();
        ctx.font = `600 ${isShortLand ? 11.5 : compact ? 12 : 13}px ${UI_FONT}`;
        const maxW = Math.min(this.width - 36, compact ? 300 : 390);
        const measured = Math.min(maxW, Math.ceil(ctx.measureText(caption).width) + 22);
        const capH = isShortLand ? 20 : 22;
        this.roundRectPath(ctx, x - measured * 0.5, capY - capH * 0.5, measured, capH, 11);
        ctx.fillStyle = "rgba(5, 22, 14, 0.78)";
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(216, 178, 92, 0.32)";
        ctx.stroke();
        ctx.fillStyle = "#e8f5ed";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(caption, x, capY + 0.5, measured - 14);
        ctx.restore();
      }
    }
    drawChipStackVisual(ctx, cx, cy, count, denomIndex, size) {
      const stepY = Math.max(2.2, size * 0.1);
      for (let i = 0; i < count; i++) {
        const y = cy - i * stepY;
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.4)";
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 2;
        this.drawSingleChip(ctx, cx, y, size, denomIndex);
        ctx.restore();
      }
    }
    drawSingleChip(ctx, cx, cy, size, denomIndex) {
      const idx = Math.max(0, Math.min(3, denomIndex));
      if (this.assets.chips) {
        const cellW = this.assets.chips.width / 4;
        const cellH = this.assets.chips.height;
        ctx.drawImage(
          this.assets.chips,
          idx * cellW,
          0,
          cellW,
          cellH,
          cx - size * 0.5,
          cy - size * 0.5,
          size,
          size
        );
      } else {
        const colors = ["#1b8a5a", "#1e5ba8", "#b42334", "#1f1f24"];
        ctx.beginPath();
        ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
        ctx.fillStyle = colors[idx];
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#e8c775";
        ctx.stroke();
      }
    }
    drawSeats(ctx, state) {
      for (let i = 0; i < state.seats.length; i++) {
        const seat = state.seats[i];
        const anchor = this.seatAnchors[i];
        if (!anchor) continue;
        const isActiveTurn = state.phase === "betting" && !state.turnTransitioning && state.activeSeat === i && !seat.isFolded && !seat.isOut;
        const isWinner = state.phase === "round_over" && state.showdown?.winnerIndex === i;
        this.drawSeatPod(ctx, seat, anchor, state, isActiveTurn, isWinner);
        this.drawSeatCards(ctx, seat, anchor, state, isWinner);
        if (seat.lastAction && seat.lastActionTimer > 0) {
          const enterT = Math.min(1, seat.lastActionAge / 0.24);
          const exitT = Math.min(1, seat.lastActionTimer / 0.36);
          const alpha = easeOutQuad(enterT) * exitT;
          const scale = enterT < 1 ? 0.72 + 0.28 * easeOutBack(enterT) : 0.94 + 0.06 * exitT;
          const offsetY = enterT < 1 ? (1 - easeOutCubic(enterT)) * 6 : -(1 - exitT) * 4;
          this.drawTopRibbon(
            ctx,
            anchor,
            seat.lastAction,
            this.getActionRibbonStyle(seat.lastAction),
            alpha,
            scale,
            offsetY
          );
        } else if (seat.turnGlow > 0.02) {
          const g = easeOutCubic(seat.turnGlow);
          const label = seat.isHuman ? "YOUR TURN" : "TURN";
          const style = seat.isHuman ? { bg: "#c88c1a", border: "#ffe588" } : { bg: "#166440", border: "#8eeab8" };
          this.drawTopRibbon(
            ctx,
            anchor,
            label,
            style,
            g,
            0.84 + 0.16 * g,
            (1 - g) * 5
          );
        }
      }
    }
    drawSeatPod(ctx, seat, anchor, state, isActiveTurn, isWinner) {
      const { podX, podY, podW, podH, layout, splitPos, avatarR } = anchor;
      const px = podX - podW * 0.5;
      const py = podY - podH * 0.5;
      const glow = isWinner ? 1 : easeOutQuad(seat.turnGlow);
      ctx.save();
      if (seat.foldFade > 0.01) {
        ctx.globalAlpha = 1 - seat.foldFade * 0.5;
      }
      if (glow > 0.01) {
        const pulse = 0.5 + Math.sin(state.elapsed * 4.2) * 0.32;
        ctx.save();
        this.roundRectPath(ctx, px - 3, py - 3, podW + 6, podH + 6, 16);
        const haloAlpha = isWinner ? 0.85 + pulse * 0.15 : (0.48 + pulse * 0.38) * glow;
        ctx.strokeStyle = isWinner ? `rgba(255, 226, 114, ${haloAlpha.toFixed(3)})` : `rgba(248, 212, 98, ${haloAlpha.toFixed(3)})`;
        ctx.lineWidth = isWinner ? 3 : 2.5;
        ctx.shadowColor = `rgba(248, 206, 92, ${(0.62 * glow).toFixed(3)})`;
        ctx.shadowBlur = 12 * glow;
        ctx.stroke();
        ctx.restore();
      }
      this.roundRectPath(ctx, px, py, podW, podH, 14);
      const bgGrad = ctx.createLinearGradient(px, py, px, py + podH);
      if (isWinner) {
        bgGrad.addColorStop(0, "rgba(24, 72, 46, 0.94)");
        bgGrad.addColorStop(1, "rgba(10, 34, 22, 0.96)");
      } else if (glow > 0.05) {
        const r0 = Math.round(7 + 7 * glow);
        const g0 = Math.round(28 + 18 * glow);
        const b0 = Math.round(19 + 12 * glow);
        bgGrad.addColorStop(0, `rgba(${r0}, ${g0}, ${b0}, ${(0.86 + 0.08 * glow).toFixed(3)})`);
        bgGrad.addColorStop(1, `rgba(6, ${Math.round(20 + 6 * glow)}, ${Math.round(14 + 3 * glow)}, ${(0.9 + 0.06 * glow).toFixed(3)})`);
      } else {
        bgGrad.addColorStop(0, "rgba(7, 28, 19, 0.86)");
        bgGrad.addColorStop(1, "rgba(5, 20, 14, 0.9)");
      }
      ctx.fillStyle = bgGrad;
      ctx.fill();
      ctx.save();
      this.roundRectPath(ctx, px, py, podW, podH, 14);
      ctx.clip();
      ctx.fillStyle = "rgba(3, 14, 9, 0.36)";
      const statusH = anchor.statusH ?? 0;
      if (layout === "side-vertical") {
        ctx.fillRect(px, py + splitPos, podW, Math.max(0, podH - splitPos - statusH));
      } else if (layout === "vertical") {
        ctx.fillRect(px, py + splitPos, podW, podH - splitPos);
      } else {
        ctx.fillRect(px + splitPos, py, podW - splitPos, podH);
      }
      ctx.strokeStyle = "rgba(220, 186, 102, 0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (layout === "side-vertical") {
        ctx.moveTo(px + 8, py + splitPos + 0.5);
        ctx.lineTo(px + podW - 8, py + splitPos + 0.5);
        if (statusH > 0) {
          const botDivY = py + podH - statusH + 0.5;
          ctx.moveTo(px + 8, botDivY);
          ctx.lineTo(px + podW - 8, botDivY);
        }
      } else if (layout === "vertical") {
        ctx.moveTo(px + 8, py + splitPos + 0.5);
        ctx.lineTo(px + podW - 8, py + splitPos + 0.5);
      } else {
        ctx.moveTo(px + splitPos + 0.5, py + 8);
        ctx.lineTo(px + splitPos + 0.5, py + podH - 8);
      }
      ctx.stroke();
      ctx.restore();
      this.roundRectPath(ctx, px, py, podW, podH, 14);
      ctx.lineWidth = 1.1 + 0.75 * glow;
      ctx.strokeStyle = glow > 0.05 ? `rgba(${Math.round(208 + 38 * glow)}, ${Math.round(174 + 37 * glow)}, ${Math.round(96 + 10 * glow)}, ${(0.36 + 0.64 * glow).toFixed(3)})` : "rgba(208, 174, 96, 0.36)";
      ctx.stroke();
      if (seat.turnGlow > 0.05 && (isActiveTurn || state.turnProgress >= 0)) {
        const barPad = 12;
        const barW = podW - barPad * 2;
        const fillFrac = state.turnProgress >= 0 ? Math.max(0.05, 1 - state.turnProgress) : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(state.elapsed * 3.4));
        ctx.save();
        ctx.globalAlpha *= easeOutQuad(seat.turnGlow);
        this.roundRectPath(ctx, px + barPad, py + podH - 4, barW * fillFrac, 2.5, 2);
        ctx.fillStyle = "#f8d36a";
        ctx.fill();
        ctx.restore();
      }
      const infoBoxX = px;
      const infoBoxY = py;
      const infoBoxW = layout === "horizontal" ? splitPos : podW;
      const infoBoxH = layout === "horizontal" ? podH : splitPos;
      if (seat.isHuman) {
        this.drawHumanPodInfo(ctx, seat, state, infoBoxX, infoBoxY, infoBoxW, infoBoxH, avatarR, isActiveTurn, isWinner);
      } else if (layout === "side-vertical") {
        this.drawSideVerticalPodInfo(
          ctx,
          seat,
          state,
          px,
          py,
          podW,
          podH,
          splitPos,
          statusH,
          avatarR,
          isActiveTurn,
          isWinner
        );
      } else {
        this.drawAIPodInfo(ctx, seat, state, infoBoxX, infoBoxY, infoBoxW, infoBoxH, avatarR, isActiveTurn, isWinner);
      }
      ctx.restore();
    }
    drawSideVerticalPodInfo(ctx, seat, state, px, py, podW, podH, infoH, statusH, avatarR, isActiveTurn, isWinner) {
      const cx = px + podW * 0.5;
      const ultraCompact = infoH < 64;
      const compact = podW < 120 || infoH < 76;
      const topPad = ultraCompact ? 6 : compact ? 9 : 12;
      const avY = py + topPad + avatarR;
      this.drawAvatarMedallion(ctx, seat, state, cx, avY, avatarR, isActiveTurn, isWinner);
      const afterAvY = avY + avatarR;
      const remainInfoH = Math.max(22, py + infoH - afterAvY);
      const nameY = afterAvY + remainInfoH * 0.34;
      const chipsY = afterAvY + remainInfoH * 0.77;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isActiveTurn ? "#ffffff" : "#f4efe2";
      ctx.font = `700 ${ultraCompact ? 11.5 : compact ? 12.5 : 14}px ${UI_FONT}`;
      ctx.fillText(seat.name, cx, nameY, podW - 12);
      const shownChips = Math.max(0, Math.round(seat.displayChips));
      ctx.fillStyle = "#ffd66b";
      ctx.font = `800 ${ultraCompact ? 11.5 : compact ? 12.5 : 14}px ${UI_FONT}`;
      ctx.fillText(shownChips.toLocaleString(), cx, chipsY, podW - 12);
      if (statusH > 0) {
        const statusCenterY = py + podH - statusH * 0.5;
        const showHandRank = (state.phase === "showdown" || state.phase === "round_over") && !seat.isFolded && !seat.isOut && !state.showdown?.wonByFold && seat.cards.length === 3 && seat.cardFlip[1] >= 0.55;
        let label;
        let bg;
        let border;
        if (showHandRank) {
          const ev = evaluateHand(seat.cards);
          label = ev.categoryName.toUpperCase();
          bg = isWinner ? "#a87414" : "#13462f";
          border = isWinner ? "#ffe588" : "#7adba8";
        } else {
          const badge = this.getSeatBadgeStyle(seat, isWinner);
          label = badge.label;
          bg = badge.bg;
          border = badge.border;
        }
        const badgeFontPx = compact ? 9.5 : 10.5;
        ctx.font = `800 ${badgeFontPx}px ${UI_FONT}`;
        const badgeW = Math.min(podW - 12, Math.max(50, Math.ceil(ctx.measureText(label).width) + 14));
        const badgeH = compact ? 17 : 19;
        const badgeX = cx - badgeW * 0.5;
        const badgeY = statusCenterY - badgeH * 0.5;
        this.roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 6);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = border;
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, cx, statusCenterY + 0.5, badgeW - 6);
      }
    }
    drawAIPodInfo(ctx, seat, state, bx, by, bw, bh, avatarR, isActiveTurn, isWinner) {
      const padX = 8;
      const avX = bx + padX + avatarR;
      const avY = by + bh * 0.5;
      this.drawAvatarMedallion(ctx, seat, state, avX, avY, avatarR, isActiveTurn, isWinner);
      const textLeft = avX + avatarR + 7;
      const textRight = bx + bw - 8;
      const textW = Math.max(48, textRight - textLeft);
      const compactText = bw < 180;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isActiveTurn ? "#ffffff" : "#f4efe2";
      ctx.font = `700 ${compactText ? 13.5 : 15}px ${UI_FONT}`;
      ctx.fillText(seat.name, textLeft, by + bh * 0.32, textW);
      const row2Y = by + bh * 0.7;
      const badge = this.getSeatBadgeStyle(seat, isWinner);
      const badgeFontPx = compactText ? 9.5 : 10.5;
      ctx.font = `800 ${badgeFontPx}px ${UI_FONT}`;
      const badgeW = Math.min(textW * 0.52, Math.ceil(ctx.measureText(badge.label).width) + 9);
      const badgeH = compactText ? 16 : 18;
      const badgeX = textRight - badgeW;
      const badgeY = row2Y - badgeH * 0.5;
      this.roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 5);
      ctx.fillStyle = badge.bg;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = badge.border;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(badge.label, badgeX + badgeW * 0.5, badgeY + badgeH * 0.5 + 0.5, badgeW - 4);
      const maxChipW = Math.max(28, badgeX - textLeft - 5);
      const shownChips = Math.max(0, Math.round(seat.displayChips));
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffd66b";
      ctx.font = `800 ${compactText ? 13 : 14.5}px ${UI_FONT}`;
      ctx.fillText(`${shownChips.toLocaleString()}`, textLeft, row2Y + 0.5, maxChipW);
    }
    drawHumanPodInfo(ctx, seat, state, bx, by, bw, bh, avatarR, isActiveTurn, isWinner) {
      const compact = bh < 96 || bw < 168;
      const padX = compact ? 8 : 12;
      const topSectionH = bh * 0.62;
      const avX = bx + padX + avatarR;
      const avY = by + topSectionH * 0.54;
      this.drawAvatarMedallion(ctx, seat, state, avX, avY, avatarR, isActiveTurn, isWinner);
      const textLeft = avX + avatarR + 8;
      const textRight = bx + bw - 8;
      const textW = Math.max(52, textRight - textLeft);
      const row1Y = by + topSectionH * 0.34;
      const badge = this.getSeatBadgeStyle(seat, isWinner);
      ctx.font = `800 ${compact ? 10 : 10.5}px ${UI_FONT}`;
      const badgeW = Math.min(textW * 0.52, Math.ceil(ctx.measureText(badge.label).width) + 10);
      const badgeH = compact ? 17 : 19;
      const badgeX = textRight - badgeW;
      const badgeY = row1Y - badgeH * 0.5;
      this.roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 5);
      ctx.fillStyle = badge.bg;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = badge.border;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badge.label, badgeX + badgeW * 0.5, badgeY + badgeH * 0.5 + 0.5, badgeW - 4);
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 ${compact ? 14.5 : 16}px ${UI_FONT}`;
      ctx.fillText("You", textLeft, row1Y + 0.5, Math.max(28, badgeX - textLeft - 4));
      const row2Y = by + topSectionH * 0.74;
      const shownChips = Math.max(0, Math.round(seat.displayChips));
      ctx.fillStyle = "#ffd66b";
      ctx.font = `800 ${compact ? 15 : 17}px ${UI_FONT}`;
      ctx.fillText(`${shownChips.toLocaleString()}`, textLeft, row2Y + 0.5, textW);
      const handEval = seat.cards.length === 3 && (seat.isSeen || state.phase === "round_over") ? evaluateHand(seat.cards) : null;
      const subText = seat.isFolded ? "Folded this round" : handEval ? handEval.detailLabel : "Blind \u2022 \xBD\xD7 bet";
      const pillY = by + bh - (compact ? 16 : 20);
      const pillH = compact ? 20 : 23;
      const pillW = bw - padX * 2;
      this.roundRectPath(ctx, bx + padX, pillY - pillH * 0.5, pillW, pillH, 7);
      ctx.fillStyle = handEval ? "rgba(18, 74, 48, 0.72)" : "rgba(12, 38, 26, 0.72)";
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = handEval ? "rgba(116, 232, 174, 0.42)" : "rgba(218, 180, 96, 0.28)";
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = seat.isFolded ? "#e8a2a8" : handEval ? "#aef8d2" : "#f2d994";
      ctx.font = `700 ${compact ? 11.5 : 12.5}px ${UI_FONT}`;
      ctx.fillText(subText, bx + bw * 0.5, pillY + 0.5, pillW - 12);
    }
    drawAvatarMedallion(ctx, seat, state, avX, avY, avatarR, isActiveTurn, isWinner) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(avX, avY, avatarR, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = "#122219";
      ctx.fill();
      ctx.clip();
      if (seat.avatarIndex === 4 && this.assets.avatarExtra) {
        const img = this.assets.avatarExtra;
        const pad = Math.round(img.width * 0.04);
        ctx.drawImage(
          img,
          pad,
          pad,
          img.width - pad * 2,
          img.height - pad * 2,
          avX - avatarR,
          avY - avatarR,
          avatarR * 2,
          avatarR * 2
        );
      } else if (this.assets.avatars) {
        const cellW = this.assets.avatars.width / 4;
        const cellH = this.assets.avatars.height;
        const pad = 4;
        ctx.drawImage(
          this.assets.avatars,
          seat.avatarIndex * cellW + pad,
          pad,
          cellW - pad * 2,
          cellH - pad * 2,
          avX - avatarR,
          avY - avatarR,
          avatarR * 2,
          avatarR * 2
        );
      }
      ctx.restore();
      ctx.beginPath();
      ctx.arc(avX, avY, avatarR, 0, Math.PI * 2);
      ctx.lineWidth = isActiveTurn || isWinner ? 2 : 1.3;
      ctx.strokeStyle = isActiveTurn || isWinner ? "#f8d36a" : "#b78e46";
      ctx.stroke();
      if (state.dealerSeat === seat.index) {
        const dx = avX - avatarR * 0.72;
        const dy = avY - avatarR * 0.72;
        const dr = Math.max(8, Math.round(avatarR * 0.48));
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, Math.PI * 2);
        ctx.fillStyle = "#f8e6b5";
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = "#6b4715";
        ctx.stroke();
        ctx.fillStyle = "#241608";
        ctx.font = `800 ${Math.max(9.5, dr)}px ${UI_FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("D", dx, dy + 0.5);
      }
    }
    getSeatBadgeStyle(seat, isWinner) {
      if (seat.isOut) {
        return { label: "OUT", bg: "#2b2525", border: "#8e8080" };
      }
      if (seat.isFolded) {
        return { label: "FOLD", bg: "#681e25", border: "#e37e86" };
      }
      if (isWinner) {
        return { label: "WIN", bg: "#a87414", border: "#ffe588" };
      }
      if (seat.isAllIn) {
        return { label: "ALL-IN", bg: "#8a235d", border: "#f8a2d2" };
      }
      if (seat.isSeen) {
        return { label: "SEEN", bg: "#146642", border: "#75e8b0" };
      }
      return { label: "BLIND", bg: "#925d12", border: "#f7cf6a" };
    }
    getActionRibbonStyle(text) {
      if (text.includes("FOLD") || text.includes("LOST")) {
        return { bg: "rgba(136, 28, 36, 0.96)", border: "#f09ba2" };
      }
      if (text.includes("RAISE") || text.includes("SHOW") || text.includes("WON")) {
        return { bg: "rgba(170, 108, 16, 0.97)", border: "#ffe588" };
      }
      return { bg: "rgba(16, 84, 54, 0.96)", border: "#9cf0c5" };
    }
    drawTopRibbon(ctx, anchor, label, style, alpha, scale = 1, offsetY = 0) {
      if (alpha <= 0.01) return;
      const compact = this.isCompact || this.isPortrait;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.font = `800 ${compact ? 11 : 12}px ${UI_FONT}`;
      const tw = Math.ceil(ctx.measureText(label).width) + 16;
      const th = 20;
      const rawX = anchor.podX;
      const rawY = anchor.podY - anchor.podH * 0.5 - 2 + offsetY;
      const cx = Math.max(tw * 0.5 + 8, Math.min(this.width - tw * 0.5 - 8, rawX));
      const cy = Math.max(th * 0.5 + 4, Math.min(this.height - th * 0.5 - 4, rawY));
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      this.roundRectPath(ctx, -tw * 0.5, -th * 0.5, tw, th, 10);
      ctx.fillStyle = style.bg;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = style.border;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 0, 0.5);
      ctx.restore();
    }
    drawSeatCards(ctx, seat, anchor, state, isWinner) {
      if (seat.cards.length === 0) return;
      const { cardW, cardH, cardSpacing: spacing } = anchor;
      if (seat.isHuman) {
        const podLeft = anchor.podX - anchor.podW * 0.5;
        const podTop = anchor.podY - anchor.podH * 0.5;
        this.playerCardRect = {
          x: podLeft + anchor.splitPos,
          y: podTop,
          w: anchor.podW - anchor.splitPos,
          h: anchor.podH
        };
      }
      for (let c = 0; c < seat.cards.length; c++) {
        const stillDealing = state.dealingCards.some(
          (d) => d.seatIndex === seat.index && d.cardIndex === c && d.progress < 1
        );
        if (stillDealing) continue;
        const offset = c - 1;
        const cx = anchor.cardsX + offset * spacing;
        const cy = anchor.cardsY + Math.abs(offset) * (seat.isHuman ? 3 : 1.5);
        const rot = offset * (seat.isHuman ? 0.055 : 0.045);
        const landAnim = seat.cardLandAnim[c] ?? 0;
        const landScale = landAnim > 0 ? 1 + Math.sin(landAnim * Math.PI) * 0.065 : 1;
        const landLift = landAnim > 0 ? -Math.sin(landAnim * Math.PI) * 3.5 : 0;
        ctx.save();
        if (seat.foldFade > 0.01) {
          ctx.globalAlpha = 1 - seat.foldFade * 0.72;
        }
        ctx.translate(cx, cy + landLift);
        ctx.rotate(rot);
        if (landScale !== 1) {
          ctx.scale(landScale, landScale);
        }
        const flip = seat.cardFlip[c];
        this.drawSingleCard(ctx, seat.cards[c], flip, cardW, cardH, isWinner);
        ctx.restore();
      }
      if (!seat.isHuman && anchor.layout !== "side-vertical" && (state.phase === "showdown" || state.phase === "round_over") && !seat.isFolded && !seat.isOut && !state.showdown?.wonByFold && seat.cards.length === 3 && seat.cardFlip[1] >= 0.55) {
        const pillT = easeOutCubic((seat.cardFlip[1] - 0.55) / 0.45);
        const ev = evaluateHand(seat.cards);
        const label = ev.categoryName.toUpperCase();
        ctx.save();
        ctx.globalAlpha = pillT;
        ctx.font = `800 10.5px ${UI_FONT}`;
        const tw = Math.ceil(ctx.measureText(label).width) + 14;
        const th = 19;
        const ly = anchor.podY + anchor.podH * 0.5 + 1 + (1 - pillT) * 5;
        const lx = Math.max(tw * 0.5 + 6, Math.min(this.width - tw * 0.5 - 6, anchor.cardsX));
        ctx.translate(lx, ly);
        const pillScale = 0.85 + 0.15 * pillT;
        ctx.scale(pillScale, pillScale);
        this.roundRectPath(ctx, -tw * 0.5, -th * 0.5, tw, th, 9.5);
        ctx.fillStyle = isWinner ? "rgba(166, 112, 16, 0.98)" : "rgba(9, 28, 19, 0.95)";
        ctx.fill();
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = isWinner ? "#ffe588" : "rgba(208, 170, 96, 0.55)";
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, 0, 0.5);
        ctx.restore();
      }
      if (seat.isHuman && state.peekPromptAlpha > 0.02) {
        const label = state.isTouchDevice ? "TAP TO PEEK" : "CLICK TO PEEK";
        const th = 20;
        const pulse = 1 + Math.sin(state.elapsed * 3) * 0.025;
        const py = anchor.podY + anchor.podH * 0.5 - 14 + (1 - state.peekPromptAlpha) * 4;
        ctx.save();
        ctx.globalAlpha = easeOutQuad(state.peekPromptAlpha);
        ctx.font = `800 10.5px ${UI_FONT}`;
        const tw = Math.ceil(ctx.measureText(label).width) + 16;
        const lx = anchor.cardsX;
        ctx.translate(lx, py);
        ctx.scale(pulse, pulse);
        this.roundRectPath(ctx, -tw * 0.5, -th * 0.5, tw, th, 10);
        ctx.fillStyle = "rgba(7, 26, 17, 0.92)";
        ctx.fill();
        ctx.strokeStyle = "rgba(248, 206, 102, 0.8)";
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.fillStyle = "#ffeaa8";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, 0, 0.5);
        ctx.restore();
      }
    }
    drawDealingCards(ctx, state) {
      for (const anim of state.dealingCards) {
        if (anim.progress <= 0 || anim.progress >= 1) continue;
        const anchor = this.seatAnchors[anim.seatIndex];
        const seat = state.seats[anim.seatIndex];
        if (!anchor || !seat) continue;
        const offset = anim.cardIndex - 1;
        const targetX = anchor.cardsX + offset * anchor.cardSpacing;
        const targetY = anchor.cardsY + Math.abs(offset) * (seat.isHuman ? 3 : 1.5);
        const targetRot = offset * (seat.isHuman ? 0.055 : 0.045);
        const t = easeOutCubic(anim.progress);
        const lift = Math.sin(anim.progress * Math.PI);
        const startX = this.showDeckStub ? this.deckPos.x : this.potPos.x;
        const startY = this.showDeckStub ? this.deckPos.y : this.potPos.y - 6;
        const x = startX + (targetX - startX) * t;
        const y = startY + (targetY - startY) * t - lift * anim.arcHeight;
        const rot = anim.startRot * (1 - t) + targetRot * t;
        const scale = 0.62 + 0.38 * easeOutQuad(anim.progress) + lift * 0.07;
        const alpha = Math.min(1, anim.progress * 7);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(scale, scale);
        ctx.shadowColor = `rgba(0, 0, 0, ${(0.28 + lift * 0.2).toFixed(3)})`;
        ctx.shadowBlur = 5 + lift * 12;
        ctx.shadowOffsetY = 2 + lift * 10;
        this.drawCardBack(ctx, anchor.cardW, anchor.cardH);
        ctx.restore();
      }
    }
    drawSingleCard(ctx, card, flipProgress, w, h, highlightGold) {
      const clamped = Math.max(0, Math.min(1, flipProgress));
      const eased = easeInOutCubic(clamped);
      const angle = eased * Math.PI;
      const showFace = eased >= 0.5;
      const scaleX = Math.max(0.03, Math.abs(Math.cos(angle)));
      const lift = Math.sin(angle);
      const scaleY = 1 + lift * 0.075;
      const skewY = Math.sin(angle * 2) * -0.055;
      ctx.save();
      if (lift > 2e-3) {
        ctx.translate(0, -lift * h * 0.14);
        ctx.transform(1, skewY, 0, 1, 0, 0);
      }
      ctx.scale(scaleX, scaleY);
      ctx.shadowColor = highlightGold ? "rgba(255, 214, 92, 0.72)" : `rgba(0, 0, 0, ${(0.4 + lift * 0.14).toFixed(3)})`;
      ctx.shadowBlur = highlightGold ? 14 : 6 + lift * 12;
      ctx.shadowOffsetY = highlightGold ? 0 : 3 + lift * 11;
      if (!showFace) {
        this.drawCardBack(ctx, w, h);
      } else {
        this.drawCardFace(ctx, card, w, h, highlightGold);
        if (eased > 0.5 && eased < 0.92) {
          const sheenT = (eased - 0.5) / 0.42;
          const sheenAlpha = Math.sin(sheenT * Math.PI) * 0.24;
          const r = Math.max(3.5, w * 0.09);
          ctx.save();
          this.roundRectPath(ctx, -w * 0.5, -h * 0.5, w, h, r);
          ctx.clip();
          const grad = ctx.createLinearGradient(-w * 0.6, -h * 0.5, w * 0.6, h * 0.5);
          grad.addColorStop(0, "rgba(255, 252, 232, 0)");
          grad.addColorStop(Math.min(0.95, Math.max(0.05, sheenT)), `rgba(255, 252, 232, ${sheenAlpha.toFixed(3)})`);
          grad.addColorStop(1, "rgba(255, 252, 232, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
          ctx.restore();
        }
      }
      ctx.restore();
    }
    drawCardBack(ctx, w, h) {
      const r = Math.max(3.5, w * 0.09);
      ctx.save();
      this.roundRectPath(ctx, -w * 0.5, -h * 0.5, w, h, r);
      ctx.clip();
      if (this.assets.cardBack) {
        ctx.drawImage(
          this.assets.cardBack,
          CARD_BACK_SRC.x,
          CARD_BACK_SRC.y,
          CARD_BACK_SRC.w,
          CARD_BACK_SRC.h,
          -w * 0.5,
          -h * 0.5,
          w,
          h
        );
      } else {
        ctx.fillStyle = "#7c1222";
        ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
        ctx.strokeStyle = "#e5c16a";
        ctx.lineWidth = 2;
        ctx.strokeRect(-w * 0.5 + 4, -h * 0.5 + 4, w - 8, h - 8);
      }
      ctx.restore();
      this.roundRectPath(ctx, -w * 0.5, -h * 0.5, w, h, r);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(248, 236, 206, 0.85)";
      ctx.stroke();
    }
    drawCardFace(ctx, card, w, h, highlightGold) {
      const r = Math.max(3.5, w * 0.09);
      const isRed = card.suit === "hearts" || card.suit === "diamonds";
      const ink = isRed ? "#b81d2a" : "#181c24";
      const rankStr = rankToLabel(card.rank);
      const suitSym = SUIT_SYMBOL[card.suit];
      this.roundRectPath(ctx, -w * 0.5, -h * 0.5, w, h, r);
      const grad = ctx.createLinearGradient(-w * 0.5, -h * 0.5, w * 0.5, h * 0.5);
      grad.addColorStop(0, "#fffdf7");
      grad.addColorStop(1, "#f3ebd8");
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.lineWidth = highlightGold ? 2.2 : 1.1;
      ctx.strokeStyle = highlightGold ? "#eab93b" : "#c6b797";
      ctx.stroke();
      this.roundRectPath(ctx, -w * 0.5 + 2.5, -h * 0.5 + 2.5, w - 5, h - 5, Math.max(2, r - 2));
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = "rgba(182, 152, 92, 0.32)";
      ctx.stroke();
      const cornerFont = Math.round(w * 0.28);
      const cornerSuit = Math.round(w * 0.22);
      ctx.fillStyle = ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = `700 ${cornerFont}px ${DISPLAY_FONT}`;
      ctx.fillText(rankStr, -w * 0.5 + w * 0.21, -h * 0.5 + h * 0.06);
      ctx.font = `${cornerSuit}px Georgia, serif`;
      ctx.fillText(suitSym, -w * 0.5 + w * 0.21, -h * 0.5 + h * 0.28);
      ctx.save();
      ctx.rotate(Math.PI);
      ctx.font = `700 ${cornerFont}px ${DISPLAY_FONT}`;
      ctx.fillText(rankStr, -w * 0.5 + w * 0.21, -h * 0.5 + h * 0.06);
      ctx.font = `${cornerSuit}px Georgia, serif`;
      ctx.fillText(suitSym, -w * 0.5 + w * 0.21, -h * 0.5 + h * 0.28);
      ctx.restore();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (card.rank >= 11 && card.rank <= 13) {
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.24, 0, Math.PI * 2);
        ctx.fillStyle = isRed ? "rgba(184, 29, 42, 0.09)" : "rgba(24, 28, 36, 0.08)";
        ctx.fill();
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = "rgba(198, 154, 68, 0.75)";
        ctx.stroke();
        ctx.fillStyle = ink;
        ctx.font = `700 ${Math.round(w * 0.35)}px ${DISPLAY_FONT}`;
        ctx.fillText(rankStr, 0, -h * 0.02);
        ctx.font = `${Math.round(w * 0.22)}px Georgia, serif`;
        ctx.fillText(suitSym, 0, h * 0.16);
      } else if (card.rank === 14) {
        ctx.fillStyle = ink;
        ctx.font = `${Math.round(w * 0.56)}px Georgia, serif`;
        ctx.fillText(suitSym, 0, 2);
      } else {
        ctx.fillStyle = ink;
        ctx.font = `${Math.round(w * 0.44)}px Georgia, serif`;
        ctx.fillText(suitSym, 0, 2);
      }
    }
    drawFlyingChips(ctx, chips) {
      const baseSize = this.isCompact || this.isPortrait ? 21 : 27;
      for (const c of chips) {
        if (c.progress <= 0 || c.progress >= 1) continue;
        const t = easeOutCubic(c.progress);
        const lift = Math.sin(c.progress * Math.PI);
        const dx = c.toX - c.fromX;
        const dy = c.toY - c.fromY;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = -dy / dist;
        const ny = dx / dist;
        const groundX = c.fromX + dx * t + nx * c.curveOffset * lift;
        const groundY = c.fromY + dy * t + ny * c.curveOffset * lift;
        const chipY = groundY - lift * c.arcHeight;
        const scale = 0.86 + lift * 0.22 + (1 - lift) * 0.12;
        const alpha = Math.min(1, c.progress * 8) * Math.min(1, (1 - c.progress) * 9);
        const size = baseSize * scale;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.ellipse(
          groundX,
          groundY + 4,
          baseSize * (0.42 - lift * 0.1),
          baseSize * (0.24 - lift * 0.06),
          0,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = `rgba(0, 0, 0, ${(0.34 - lift * 0.14).toFixed(3)})`;
        ctx.fill();
        this.drawSingleChip(ctx, groundX, chipY, size, c.denomIndex);
        ctx.restore();
      }
    }
    drawSparkles(ctx) {
      for (const s of this.sparkles) {
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = `hsl(${s.hue}, 92%, 68%)`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    roundRectPath(ctx, x, y, w, h, r) {
      const rad = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }
  };

  // src/main.ts
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }
  async function boot() {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const canvas = byId("table-canvas");
    const titleOverlay = byId("title-overlay");
    const hudRoot = byId("hud-root");
    const rulesModal = byId("rules-modal");
    const showdownBanner = byId("showdown-banner");
    const showdownTitle = byId("showdown-title");
    const showdownDetail = byId("showdown-detail");
    const actionBar = byId("action-bar");
    const roundOverBar = byId("round-over-bar");
    const matchOverModal = byId("match-over-modal");
    const matchOverHeading = byId("match-over-heading");
    const matchOverBody = byId("match-over-body");
    const btnStart = byId("btn-start");
    const btnRules = byId("btn-rules");
    const btnCloseRules = byId("btn-close-rules");
    const btnMute = byId("btn-mute");
    const btnBet = byId("btn-bet");
    const btnRaise = byId("btn-raise");
    const btnShow = byId("btn-show");
    const btnSideShow = byId("btn-sideshow");
    const btnFold = byId("btn-fold");
    const btnNextRound = byId("btn-next-round");
    const btnRebuy = byId("btn-rebuy");
    const btnNewMatch = byId("btn-new-match");
    const btnModalRebuy = byId("btn-modal-rebuy");
    const btnModalNewMatch = byId("btn-modal-new-match");
    const statBest = byId("stat-best");
    const statWins = byId("stat-wins");
    const renderer = new TableRenderer(canvas);
    const audio = new AudioManager();
    renderer.loadAssets().catch(() => {
    });
    const updateUI = (v) => {
      const onTitle = v.phase === "title";
      titleOverlay.classList.toggle("hidden", !onTitle);
      if (!onTitle && history.state && history.state.root) {
        history.pushState({ app: true }, "");
      }
      hudRoot.classList.toggle("hidden", onTitle);
      statBest.textContent = v.stats.bestBankroll.toLocaleString();
      statWins.textContent = `${v.stats.handsWon}`;
      btnMute.textContent = v.stats.muted ? "Muted" : "Sound";
      btnMute.setAttribute("aria-pressed", String(v.stats.muted));
      if (onTitle) return;
      const isRoundOver = v.phase === "round_over";
      const isMatchOver = v.phase === "match_over";
      const showResult = isRoundOver && v.showdown !== null;
      showdownBanner.classList.toggle("hidden", !showResult);
      if (showResult && v.showdown) {
        const playerWon = v.showdown.winnerIndex === 0;
        showdownBanner.classList.toggle("player-won", playerWon);
        showdownTitle.textContent = playerWon ? `You Win +${v.showdown.potWon.toLocaleString()} Chips!` : `${v.showdown.winnerName} Wins +${v.showdown.potWon.toLocaleString()} Chips`;
        showdownDetail.textContent = v.showdown.wonByFold ? "All other players folded" : v.showdown.wonBySuitTieBreaker && v.showdown.tieBreakerSuit ? `${v.showdown.winningHand?.detailLabel ?? ""} \u2022 Suit Tie-Breaker!` : v.showdown.winningHand?.detailLabel ?? "";
      }
      actionBar.classList.toggle("hidden", isRoundOver || isMatchOver);
      actionBar.classList.toggle("is-my-turn", v.isPlayerTurn && !isRoundOver && !isMatchOver);
      actionBar.classList.toggle("is-waiting", !v.isPlayerTurn && !isRoundOver && !isMatchOver);
      roundOverBar.classList.toggle("hidden", !isRoundOver);
      matchOverModal.classList.toggle("hidden", !isMatchOver);
      if (isMatchOver) {
        if (v.allOpponentsBusted) {
          matchOverHeading.textContent = "Table Cleared!";
          matchOverBody.textContent = `You swept every opponent off the table with ${v.playerChips.toLocaleString()} chips.`;
          btnModalRebuy.classList.add("hidden");
        } else {
          matchOverHeading.textContent = "Out of Chips";
          matchOverBody.textContent = "Your stack ran dry. Rebuy 1,000 chips to continue or start a fresh match.";
          btnModalRebuy.classList.remove("hidden");
        }
      }
      if (isRoundOver) {
        btnNextRound.classList.toggle("hidden", v.playerBusted || v.allOpponentsBusted);
        btnRebuy.classList.toggle("hidden", !v.playerBusted);
        btnNewMatch.classList.toggle("hidden", !(v.playerBusted || v.allOpponentsBusted));
      }
      btnBet.disabled = !v.canBet;
      btnBet.innerHTML = `<span class="btn-main">${v.betLabel}</span><span class="btn-sub">${v.betCost}</span>`;
      btnRaise.disabled = !v.canRaise;
      btnRaise.innerHTML = `<span class="btn-main">Raise 2\xD7</span><span class="btn-sub">${v.raiseCost}</span>`;
      btnShow.classList.toggle("hidden", !v.canShow);
      btnShow.disabled = !v.canShow;
      btnShow.innerHTML = `<span class="btn-main">Show</span><span class="btn-sub">${v.showCost}</span>`;
      btnSideShow.classList.toggle("hidden", !v.canSideShow);
      btnSideShow.disabled = !v.canSideShow;
      btnSideShow.innerHTML = `<span class="btn-main">Side Show</span><span class="btn-sub">${v.sideShowCost}</span>`;
      btnFold.disabled = !v.canFold;
    };
    const game = new PokerTableGame(renderer, audio, updateUI);
    updateUI(game.getUIState());
    btnStart.addEventListener("click", () => game.startNewMatch());
    btnBet.addEventListener("click", () => game.humanBet(false));
    btnRaise.addEventListener("click", () => game.humanBet(true));
    btnFold.addEventListener("click", () => game.humanFold());
    btnShow.addEventListener("click", () => game.humanShow());
    btnSideShow.addEventListener("click", () => game.humanSideShow());
    btnNextRound.addEventListener("click", () => game.startNextRound());
    btnRebuy.addEventListener("click", () => game.rebuyPlayer());
    btnNewMatch.addEventListener("click", () => game.startNewMatch());
    btnModalRebuy.addEventListener("click", () => game.rebuyPlayer());
    btnModalNewMatch.addEventListener("click", () => game.startNewMatch());
    btnMute.addEventListener("click", () => game.toggleMute());
    btnRules.addEventListener("click", () => {
      audio.unlock();
      audio.play("button_click");
      rulesModal.classList.toggle("hidden");
    });
    btnCloseRules.addEventListener("click", () => {
      audio.play("button_click");
      rulesModal.classList.add("hidden");
    });
    rulesModal.addEventListener("click", (e) => {
      if (e.target === rulesModal) {
        rulesModal.classList.add("hidden");
      }
    });
    // Android/browser Back button: never exit straight from a match
    const leaveModal = byId("leave-modal");
    let skipPop = false;
    history.replaceState({ root: true }, "");
    window.addEventListener("popstate", () => {
      if (skipPop) {
        skipPop = false;
        return;
      }
      if (game.getSnapshot().phase === "title") return;
      if (!rulesModal.classList.contains("hidden")) {
        rulesModal.classList.add("hidden");
      } else if (leaveModal.classList.contains("hidden")) {
        leaveModal.classList.remove("hidden");
        game.setPaused(true);
      } else {
        leaveModal.classList.add("hidden");
        game.setPaused(false);
      }
      history.pushState({ app: true }, "");
    });
    byId("btn-keep-playing").addEventListener("click", () => {
      audio.play("button_click");
      leaveModal.classList.add("hidden");
      game.setPaused(false);
    });
    byId("btn-quit-title").addEventListener("click", () => {
      leaveModal.classList.add("hidden");
      rulesModal.classList.add("hidden");
      game.goToTitle();
      if (history.state && history.state.app) {
        skipPop = true;
        history.back();
      }
    });
    canvas.addEventListener("pointerdown", (e) => {
      audio.unlock();
      if (renderer.isPointOnPlayerCards(e.clientX, e.clientY)) {
        game.peekHumanCards();
      }
    });
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();
      if (key === "escape" && !rulesModal.classList.contains("hidden")) {
        rulesModal.classList.add("hidden");
        return;
      }
      const snap = game.getSnapshot();
      if (snap.phase === "title" && (key === "enter" || key === " ")) {
        e.preventDefault();
        game.startNewMatch();
        return;
      }
      if (key === "m") {
        game.toggleMute();
        return;
      }
      if (snap.phase === "betting") {
        if (key === "p") game.peekHumanCards();
        else if (key === "c" || key === " ") {
          e.preventDefault();
          game.humanBet(false);
        } else if (key === "r") game.humanBet(true);
        else if (key === "f") game.humanFold();
        else if (key === "s") {
          const ui = game.getUIState();
          if (ui.canShow) game.humanShow();
          else if (ui.canSideShow) game.humanSideShow();
        }
      } else if (snap.phase === "round_over" && (key === "enter" || key === "n" || key === " ")) {
        e.preventDefault();
        const ui = game.getUIState();
        if (ui.playerBusted) game.rebuyPlayer();
        else if (ui.allOpponentsBusted) game.startNewMatch();
        else game.startNextRound();
      }
    });
    const onResize = () => renderer.resize();
    window.addEventListener("resize", onResize);
    let lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1e3));
      lastTime = now;
      game.tick(dt);
      game.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    window.game = {
      get state() {
        return game.getSnapshot();
      },
      sim(seconds) {
        const step = 1 / 60;
        let remaining = Math.max(0, seconds);
        while (remaining > 0) {
          const dt = Math.min(step, remaining);
          game.tick(dt);
          remaining -= dt;
        }
        game.render();
      },
      pause() {
        game.setPaused(true);
      },
      resume() {
        game.setPaused(false);
      },
      startMatch() {
        game.startNewMatch();
      },
      peek() {
        game.peekHumanCards();
      },
      bet(raise = false) {
        game.humanBet(raise);
      },
      fold() {
        game.humanFold();
      },
      show() {
        game.humanShow();
      },
      sideShow() {
        game.humanSideShow();
      },
      nextRound() {
        game.startNextRound();
      }
    };
  }
  boot().catch((err) => {
    console.error("Royal Flush Three failed to boot:", err);
  });
})();
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ob3dsZXIvZGlzdC9ob3dsZXIuanMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9ydWxlcy50cyIsICIuLi9zcmMvYWkudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9nYW1lLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgImltcG9ydCB7IEhvd2wsIEhvd2xlciB9IGZyb20gJ2hvd2xlcic7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdjYXJkX3NodWZmbGUnXG4gIHwgJ2NhcmRfZGVhbCdcbiAgfCAnY2FyZF9wZWVrJ1xuICB8ICdjYXJkX2ZsaXAnXG4gIHwgJ2NoaXBfY2xpbmsnXG4gIHwgJ2NoaXBfc3RhY2snXG4gIHwgJ2NoaXBfcG90X3dpbidcbiAgfCAnZm9sZCdcbiAgfCAnc2hvd2Rvd25fcmV2ZWFsJ1xuICB8ICd0dXJuX2NoaW1lJ1xuICB8ICd3aW5fY2hpbWUnXG4gIHwgJ2xvc2VfdG9uZSdcbiAgfCAnYnV0dG9uX2NsaWNrJztcblxuY29uc3QgU0ZYX0ZJTEVTOiBSZWNvcmQ8U2Z4TmFtZSwgeyBzcmM6IHN0cmluZzsgdm9sdW1lOiBudW1iZXI7IHBpdGNoSml0dGVyPzogbnVtYmVyIH0+ID0ge1xuICBjYXJkX3NodWZmbGU6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL2NhcmRfc2h1ZmZsZS53YXYnLCB2b2x1bWU6IDAuNTYsIHBpdGNoSml0dGVyOiAwLjA0IH0sXG4gIGNhcmRfZGVhbDogeyBzcmM6ICdhc3NldHMvYXVkaW8vY2FyZF9kZWFsLndhdicsIHZvbHVtZTogMC40OCwgcGl0Y2hKaXR0ZXI6IDAuMDggfSxcbiAgY2FyZF9wZWVrOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9jYXJkX3BlZWsud2F2Jywgdm9sdW1lOiAwLjU4LCBwaXRjaEppdHRlcjogMC4wNSB9LFxuICBjYXJkX2ZsaXA6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL2NhcmRfZmxpcC53YXYnLCB2b2x1bWU6IDAuNTUsIHBpdGNoSml0dGVyOiAwLjA2IH0sXG4gIGNoaXBfY2xpbms6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL2NoaXBfY2xpbmsud2F2Jywgdm9sdW1lOiAwLjU2LCBwaXRjaEppdHRlcjogMC4wOCB9LFxuICBjaGlwX3N0YWNrOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9jaGlwX3N0YWNrLndhdicsIHZvbHVtZTogMC42NCwgcGl0Y2hKaXR0ZXI6IDAuMDYgfSxcbiAgY2hpcF9wb3Rfd2luOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9jaGlwX3BvdF93aW4ud2F2Jywgdm9sdW1lOiAwLjY1IH0sXG4gIGZvbGQ6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL2ZvbGQud2F2Jywgdm9sdW1lOiAwLjUyLCBwaXRjaEppdHRlcjogMC4wNSB9LFxuICBzaG93ZG93bl9yZXZlYWw6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3Nob3dkb3duX3JldmVhbC53YXYnLCB2b2x1bWU6IDAuNTIgfSxcbiAgdHVybl9jaGltZTogeyBzcmM6ICdhc3NldHMvYXVkaW8vdHVybl9jaGltZS53YXYnLCB2b2x1bWU6IDAuMzYgfSxcbiAgd2luX2NoaW1lOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby93aW5fY2hpbWUud2F2Jywgdm9sdW1lOiAwLjU4IH0sXG4gIGxvc2VfdG9uZTogeyBzcmM6ICdhc3NldHMvYXVkaW8vbG9zZV90b25lLndhdicsIHZvbHVtZTogMC40MiB9LFxuICBidXR0b25fY2xpY2s6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL2J1dHRvbl9jbGljay53YXYnLCB2b2x1bWU6IDAuMzYsIHBpdGNoSml0dGVyOiAwLjA0IH0sXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBiZ206IEhvd2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZng6IFBhcnRpYWw8UmVjb3JkPFNmeE5hbWUsIEhvd2w+PiA9IHt9O1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpbml0aWFsaXplZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBpbml0KGluaXRpYWxNdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gICAgSG93bGVyLm11dGUodGhpcy5tdXRlZCk7XG4gICAgaWYgKHRoaXMuaW5pdGlhbGl6ZWQpIHJldHVybjtcbiAgICB0aGlzLmluaXRpYWxpemVkID0gdHJ1ZTtcblxuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9sb3VuZ2VfYmdtLm1wMyddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4yNCxcbiAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgfSk7XG5cbiAgICAoT2JqZWN0LmtleXMoU0ZYX0ZJTEVTKSBhcyBTZnhOYW1lW10pLmZvckVhY2goKGtleSkgPT4ge1xuICAgICAgY29uc3QgY2ZnID0gU0ZYX0ZJTEVTW2tleV07XG4gICAgICB0aGlzLnNmeFtrZXldID0gbmV3IEhvd2woe1xuICAgICAgICBzcmM6IFtjZmcuc3JjXSxcbiAgICAgICAgdm9sdW1lOiBjZmcudm9sdW1lLFxuICAgICAgICBwcmVsb2FkOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChIb3dsZXIuY3R4ICYmIEhvd2xlci5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIGNvbnRleHQgcmVzdW1lIGVycm9ycyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG4gICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmUgcGxheWJhY2sgZXJyb3JzXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkobmFtZTogU2Z4TmFtZSk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgY29uc3Qgc291bmQgPSB0aGlzLnNmeFtuYW1lXTtcbiAgICBpZiAoIXNvdW5kKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGlkID0gc291bmQucGxheSgpO1xuICAgICAgY29uc3Qgaml0dGVyID0gU0ZYX0ZJTEVTW25hbWVdLnBpdGNoSml0dGVyO1xuICAgICAgaWYgKGppdHRlciAmJiB0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGNvbnN0IHJhdGUgPSAxICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXI7XG4gICAgICAgIHNvdW5kLnJhdGUocmF0ZSwgaWQpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHBsYXliYWNrIGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBIb3dsZXIubXV0ZSh0aGlzLm11dGVkKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLnVubG9jaygpO1xuICAgICAgdGhpcy5wbGF5KCdidXR0b25fY2xpY2snKTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDYXJkLCBIYW5kQ2F0ZWdvcnksIEhhbmRFdmFsdWF0aW9uLCBSYW5rLCBTdWl0IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTVUlUX1BSSU9SSVRZOiBSZWNvcmQ8U3VpdCwgbnVtYmVyPiA9IHtcbiAgc3BhZGVzOiA0LFxuICBoZWFydHM6IDMsXG4gIGRpYW1vbmRzOiAyLFxuICBjbHViczogMSxcbn07XG5cbmV4cG9ydCBjb25zdCBTVUlUX1NZTUJPTDogUmVjb3JkPFN1aXQsIHN0cmluZz4gPSB7XG4gIHNwYWRlczogJ1x1MjY2MCcsXG4gIGhlYXJ0czogJ1x1MjY2NScsXG4gIGRpYW1vbmRzOiAnXHUyNjY2JyxcbiAgY2x1YnM6ICdcdTI2NjMnLFxufTtcblxuZXhwb3J0IGNvbnN0IFNVSVRfTEFCRUw6IFJlY29yZDxTdWl0LCBzdHJpbmc+ID0ge1xuICBzcGFkZXM6ICdTcGFkZXMnLFxuICBoZWFydHM6ICdIZWFydHMnLFxuICBkaWFtb25kczogJ0RpYW1vbmRzJyxcbiAgY2x1YnM6ICdDbHVicycsXG59O1xuXG5leHBvcnQgY29uc3QgU1VJVFM6IFN1aXRbXSA9IFsnc3BhZGVzJywgJ2hlYXJ0cycsICdkaWFtb25kcycsICdjbHVicyddO1xuZXhwb3J0IGNvbnN0IFJBTktTOiBSYW5rW10gPSBbMiwgMywgNCwgNSwgNiwgNywgOCwgOSwgMTAsIDExLCAxMiwgMTMsIDE0XTtcblxuZXhwb3J0IGZ1bmN0aW9uIHJhbmtUb0xhYmVsKHJhbms6IFJhbmspOiBzdHJpbmcge1xuICBzd2l0Y2ggKHJhbmspIHtcbiAgICBjYXNlIDE0OlxuICAgICAgcmV0dXJuICdBJztcbiAgICBjYXNlIDEzOlxuICAgICAgcmV0dXJuICdLJztcbiAgICBjYXNlIDEyOlxuICAgICAgcmV0dXJuICdRJztcbiAgICBjYXNlIDExOlxuICAgICAgcmV0dXJuICdKJztcbiAgICBkZWZhdWx0OlxuICAgICAgcmV0dXJuIFN0cmluZyhyYW5rKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmFua1RvRnVsbE5hbWUocmFuazogUmFuayk6IHN0cmluZyB7XG4gIHN3aXRjaCAocmFuaykge1xuICAgIGNhc2UgMTQ6XG4gICAgICByZXR1cm4gJ0FjZSc7XG4gICAgY2FzZSAxMzpcbiAgICAgIHJldHVybiAnS2luZyc7XG4gICAgY2FzZSAxMjpcbiAgICAgIHJldHVybiAnUXVlZW4nO1xuICAgIGNhc2UgMTE6XG4gICAgICByZXR1cm4gJ0phY2snO1xuICAgIGRlZmF1bHQ6XG4gICAgICByZXR1cm4gU3RyaW5nKHJhbmspO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVEZWNrKCk6IENhcmRbXSB7XG4gIGNvbnN0IGRlY2s6IENhcmRbXSA9IFtdO1xuICBmb3IgKGNvbnN0IHN1aXQgb2YgU1VJVFMpIHtcbiAgICBmb3IgKGNvbnN0IHJhbmsgb2YgUkFOS1MpIHtcbiAgICAgIGRlY2sucHVzaCh7IHN1aXQsIHJhbmssIGlkOiBgJHtyYW5rfV8ke3N1aXR9YCB9KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIGRlY2s7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzaHVmZmxlRGVjayhkZWNrOiBDYXJkW10sIHJuZzogKCkgPT4gbnVtYmVyID0gTWF0aC5yYW5kb20pOiBDYXJkW10ge1xuICBjb25zdCBjb3B5ID0gZGVjay5zbGljZSgpO1xuICBmb3IgKGxldCBpID0gY29weS5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3Iocm5nKCkgKiAoaSArIDEpKTtcbiAgICBjb25zdCB0bXAgPSBjb3B5W2ldO1xuICAgIGNvcHlbaV0gPSBjb3B5W2pdO1xuICAgIGNvcHlbal0gPSB0bXA7XG4gIH1cbiAgcmV0dXJuIGNvcHk7XG59XG5cbmZ1bmN0aW9uIGdldEhpZ2hlc3RTdWl0KGNhcmRzOiBDYXJkW10pOiBTdWl0IHtcbiAgbGV0IGJlc3QgPSBjYXJkc1swXS5zdWl0O1xuICBmb3IgKGxldCBpID0gMTsgaSA8IGNhcmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgaWYgKFNVSVRfUFJJT1JJVFlbY2FyZHNbaV0uc3VpdF0gPiBTVUlUX1BSSU9SSVRZW2Jlc3RdKSB7XG4gICAgICBiZXN0ID0gY2FyZHNbaV0uc3VpdDtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIGJlc3Q7XG59XG5cbi8qKlxuICogRXZhbHVhdGVzIGEgMy1jYXJkIGhhbmQgdW5kZXIgY2xhc3NpYyB0aHJlZS1jYXJkIHBva2VyIHJhbmtpbmdzOlxuICogMS4gVHJpbyAoVGhyZWUgb2YgYSBLaW5kKVxuICogMi4gUHVyZSBTZXF1ZW5jZSAoU3RyYWlnaHQgRmx1c2g6IEEtSy1RID4gQS0yLTMgPiBLLVEtSiA+IC4uLiA+IDQtMy0yKVxuICogMy4gU2VxdWVuY2UgKFN0cmFpZ2h0OiBBLUstUSA+IEEtMi0zID4gSy1RLUogPiAuLi4gPiA0LTMtMilcbiAqIDQuIENvbG9yIChGbHVzaClcbiAqIDUuIFBhaXJcbiAqIDYuIEhpZ2ggQ2FyZFxuICpcbiAqIFRpZS1icmVha2VyOiBoaWdoZXN0IHJhbmtpbmcgc3VpdCAoU3BhZGVzID4gSGVhcnRzID4gRGlhbW9uZHMgPiBDbHVicykuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZUhhbmQoY2FyZHM6IENhcmRbXSk6IEhhbmRFdmFsdWF0aW9uIHtcbiAgaWYgKGNhcmRzLmxlbmd0aCAhPT0gMykge1xuICAgIHRocm93IG5ldyBFcnJvcihgRXhwZWN0ZWQgMyBjYXJkcywgZ290ICR7Y2FyZHMubGVuZ3RofWApO1xuICB9XG5cbiAgLy8gU29ydCBkZXNjZW5kaW5nIGJ5IHJhbmssIHRoZW4gYnkgc3VpdCBwcmlvcml0eVxuICBjb25zdCBzb3J0ZWQgPSBjYXJkcy5zbGljZSgpLnNvcnQoKGEsIGIpID0+IHtcbiAgICBpZiAoYi5yYW5rICE9PSBhLnJhbmspIHJldHVybiBiLnJhbmsgLSBhLnJhbms7XG4gICAgcmV0dXJuIFNVSVRfUFJJT1JJVFlbYi5zdWl0XSAtIFNVSVRfUFJJT1JJVFlbYS5zdWl0XTtcbiAgfSk7XG5cbiAgY29uc3QgW2MwLCBjMSwgYzJdID0gc29ydGVkO1xuICBjb25zdCByMCA9IGMwLnJhbms7XG4gIGNvbnN0IHIxID0gYzEucmFuaztcbiAgY29uc3QgcjIgPSBjMi5yYW5rO1xuXG4gIGNvbnN0IGlzRmx1c2ggPSBjMC5zdWl0ID09PSBjMS5zdWl0ICYmIGMxLnN1aXQgPT09IGMyLnN1aXQ7XG4gIGNvbnN0IGlzVHJpbyA9IHIwID09PSByMSAmJiByMSA9PT0gcjI7XG5cbiAgLy8gVHJhZGl0aW9uYWwgMy1jYXJkIHN0cmFpZ2h0IG9yZGVyaW5nOiBBLUstUSAoMTUpID4gQS0yLTMgKDE0KSA+IEstUS1KICgxMykgPiAuLi4gPiA0LTMtMiAoNClcbiAgbGV0IHNlcXVlbmNlUmFuayA9IDA7XG4gIGxldCBpc1NlcXVlbmNlID0gZmFsc2U7XG4gIGlmIChyMCA9PT0gMTQgJiYgcjEgPT09IDEzICYmIHIyID09PSAxMikge1xuICAgIGlzU2VxdWVuY2UgPSB0cnVlO1xuICAgIHNlcXVlbmNlUmFuayA9IDE1O1xuICB9IGVsc2UgaWYgKHIwID09PSAxNCAmJiByMSA9PT0gMyAmJiByMiA9PT0gMikge1xuICAgIGlzU2VxdWVuY2UgPSB0cnVlO1xuICAgIHNlcXVlbmNlUmFuayA9IDE0O1xuICB9IGVsc2UgaWYgKHIwIC0gMSA9PT0gcjEgJiYgcjEgLSAxID09PSByMikge1xuICAgIGlzU2VxdWVuY2UgPSB0cnVlO1xuICAgIHNlcXVlbmNlUmFuayA9IHIwOyAvLyAxMyBmb3IgSy1RLUogZG93biB0byA0IGZvciA0LTMtMlxuICB9XG5cbiAgLy8gU3VpdCB0aWUtYnJlYWtlciB2ZWN0b3I6IHNvcnRlZCBzdWl0cyBkZXNjZW5kaW5nIChoaWdoZXN0IHN1aXQgaW4gaGFuZCBmaXJzdClcbiAgY29uc3Qgc29ydGVkU3VpdHNEZXNjID0gY2FyZHNcbiAgICAubWFwKChjKSA9PiBTVUlUX1BSSU9SSVRZW2Muc3VpdF0pXG4gICAgLnNvcnQoKGEsIGIpID0+IGIgLSBhKTtcbiAgY29uc3QgaGlnaGVzdFN1aXQgPSBnZXRIaWdoZXN0U3VpdChjYXJkcyk7XG5cbiAgaWYgKGlzVHJpbykge1xuICAgIGNvbnN0IHN0cmVuZ3RoID0gMC45NCArICgocjAgLSAyKSAvIDEyKSAqIDAuMDY7XG4gICAgcmV0dXJuIHtcbiAgICAgIGNhdGVnb3J5OiBIYW5kQ2F0ZWdvcnkuVHJpbyxcbiAgICAgIGNhdGVnb3J5TmFtZTogJ1RyaW8nLFxuICAgICAgZGV0YWlsTGFiZWw6IGBUcmlvIG9mICR7cmFua1RvRnVsbE5hbWUocjApfXNgLFxuICAgICAgcmFua1ZhbHVlczogW3IwXSxcbiAgICAgIHN1aXRWYWx1ZXM6IHNvcnRlZFN1aXRzRGVzYyxcbiAgICAgIGhpZ2hlc3RTdWl0LFxuICAgICAgc3RyZW5ndGgsXG4gICAgfTtcbiAgfVxuXG4gIGlmIChpc1NlcXVlbmNlICYmIGlzRmx1c2gpIHtcbiAgICBjb25zdCBzZXFMYWJlbCA9XG4gICAgICBzZXF1ZW5jZVJhbmsgPT09IDE1XG4gICAgICAgID8gJ0EtSy1RJ1xuICAgICAgICA6IHNlcXVlbmNlUmFuayA9PT0gMTRcbiAgICAgICAgICA/ICdBLTItMydcbiAgICAgICAgICA6IGAke3JhbmtUb0xhYmVsKHIwKX0tJHtyYW5rVG9MYWJlbChyMSl9LSR7cmFua1RvTGFiZWwocjIpfWA7XG4gICAgY29uc3Qgc3RyZW5ndGggPSAwLjg2ICsgKChzZXF1ZW5jZVJhbmsgLSA0KSAvIDExKSAqIDAuMDg7XG4gICAgcmV0dXJuIHtcbiAgICAgIGNhdGVnb3J5OiBIYW5kQ2F0ZWdvcnkuUHVyZVNlcXVlbmNlLFxuICAgICAgY2F0ZWdvcnlOYW1lOiAnUHVyZSBTZXF1ZW5jZScsXG4gICAgICBkZXRhaWxMYWJlbDogYFB1cmUgU2VxdWVuY2UgKCR7c2VxTGFiZWx9ICR7U1VJVF9TWU1CT0xbYzAuc3VpdF19KWAsXG4gICAgICByYW5rVmFsdWVzOiBbc2VxdWVuY2VSYW5rXSxcbiAgICAgIHN1aXRWYWx1ZXM6IFtTVUlUX1BSSU9SSVRZW2MwLnN1aXRdXSxcbiAgICAgIGhpZ2hlc3RTdWl0OiBjMC5zdWl0LFxuICAgICAgc3RyZW5ndGgsXG4gICAgfTtcbiAgfVxuXG4gIGlmIChpc1NlcXVlbmNlKSB7XG4gICAgY29uc3Qgc2VxTGFiZWwgPVxuICAgICAgc2VxdWVuY2VSYW5rID09PSAxNVxuICAgICAgICA/ICdBLUstUSdcbiAgICAgICAgOiBzZXF1ZW5jZVJhbmsgPT09IDE0XG4gICAgICAgICAgPyAnQS0yLTMnXG4gICAgICAgICAgOiBgJHtyYW5rVG9MYWJlbChyMCl9LSR7cmFua1RvTGFiZWwocjEpfS0ke3JhbmtUb0xhYmVsKHIyKX1gO1xuICAgIGNvbnN0IHN0cmVuZ3RoID0gMC43MiArICgoc2VxdWVuY2VSYW5rIC0gNCkgLyAxMSkgKiAwLjEzO1xuICAgIHJldHVybiB7XG4gICAgICBjYXRlZ29yeTogSGFuZENhdGVnb3J5LlNlcXVlbmNlLFxuICAgICAgY2F0ZWdvcnlOYW1lOiAnU2VxdWVuY2UnLFxuICAgICAgZGV0YWlsTGFiZWw6IGBTZXF1ZW5jZSAoJHtzZXFMYWJlbH0pYCxcbiAgICAgIHJhbmtWYWx1ZXM6IFtzZXF1ZW5jZVJhbmtdLFxuICAgICAgc3VpdFZhbHVlczogW1NVSVRfUFJJT1JJVFlbYzAuc3VpdF0sIFNVSVRfUFJJT1JJVFlbYzEuc3VpdF0sIFNVSVRfUFJJT1JJVFlbYzIuc3VpdF1dLFxuICAgICAgaGlnaGVzdFN1aXQsXG4gICAgICBzdHJlbmd0aCxcbiAgICB9O1xuICB9XG5cbiAgaWYgKGlzRmx1c2gpIHtcbiAgICBjb25zdCBzdHJlbmd0aCA9IDAuNTYgKyAoKHIwIC0gNSkgLyA5KSAqIDAuMTU7XG4gICAgcmV0dXJuIHtcbiAgICAgIGNhdGVnb3J5OiBIYW5kQ2F0ZWdvcnkuQ29sb3IsXG4gICAgICBjYXRlZ29yeU5hbWU6ICdDb2xvcicsXG4gICAgICBkZXRhaWxMYWJlbDogYENvbG9yICgke3JhbmtUb0xhYmVsKHIwKX0gSGlnaCAke1NVSVRfU1lNQk9MW2MwLnN1aXRdfSlgLFxuICAgICAgcmFua1ZhbHVlczogW3IwLCByMSwgcjJdLFxuICAgICAgc3VpdFZhbHVlczogW1NVSVRfUFJJT1JJVFlbYzAuc3VpdF1dLFxuICAgICAgaGlnaGVzdFN1aXQ6IGMwLnN1aXQsXG4gICAgICBzdHJlbmd0aCxcbiAgICB9O1xuICB9XG5cbiAgLy8gUGFpciBjaGVja1xuICBpZiAocjAgPT09IHIxIHx8IHIxID09PSByMikge1xuICAgIGNvbnN0IHBhaXJSYW5rID0gcjAgPT09IHIxID8gcjAgOiByMTtcbiAgICBjb25zdCBraWNrZXIgPSByMCA9PT0gcjEgPyByMiA6IHIwO1xuICAgIGNvbnN0IHBhaXJDYXJkcyA9IHNvcnRlZC5maWx0ZXIoKGMpID0+IGMucmFuayA9PT0gcGFpclJhbmspO1xuICAgIGNvbnN0IGtpY2tlckNhcmQgPSBzb3J0ZWQuZmluZCgoYykgPT4gYy5yYW5rID09PSBraWNrZXIpITtcbiAgICBjb25zdCBwYWlyVG9wU3VpdCA9IE1hdGgubWF4KFNVSVRfUFJJT1JJVFlbcGFpckNhcmRzWzBdLnN1aXRdLCBTVUlUX1BSSU9SSVRZW3BhaXJDYXJkc1sxXS5zdWl0XSk7XG4gICAgY29uc3Qgc3RyZW5ndGggPSAwLjMyICsgKChwYWlyUmFuayAtIDIpIC8gMTIpICogMC4yMiArICgoa2lja2VyIC0gMikgLyAxMikgKiAwLjAyO1xuICAgIHJldHVybiB7XG4gICAgICBjYXRlZ29yeTogSGFuZENhdGVnb3J5LlBhaXIsXG4gICAgICBjYXRlZ29yeU5hbWU6ICdQYWlyJyxcbiAgICAgIGRldGFpbExhYmVsOiBgUGFpciBvZiAke3JhbmtUb0Z1bGxOYW1lKHBhaXJSYW5rKX1zYCxcbiAgICAgIHJhbmtWYWx1ZXM6IFtwYWlyUmFuaywga2lja2VyXSxcbiAgICAgIHN1aXRWYWx1ZXM6IFtwYWlyVG9wU3VpdCwgU1VJVF9QUklPUklUWVtraWNrZXJDYXJkLnN1aXRdXSxcbiAgICAgIGhpZ2hlc3RTdWl0OiBwYWlyQ2FyZHNbMF0uc3VpdCxcbiAgICAgIHN0cmVuZ3RoLFxuICAgIH07XG4gIH1cblxuICAvLyBIaWdoIENhcmRcbiAgY29uc3Qgc3RyZW5ndGggPSAwLjA1ICsgKChyMCAtIDUpIC8gOSkgKiAwLjIyICsgKChyMSAtIDMpIC8gMTApICogMC4wNDtcbiAgcmV0dXJuIHtcbiAgICBjYXRlZ29yeTogSGFuZENhdGVnb3J5LkhpZ2hDYXJkLFxuICAgIGNhdGVnb3J5TmFtZTogJ0hpZ2ggQ2FyZCcsXG4gICAgZGV0YWlsTGFiZWw6IGAke3JhbmtUb0Z1bGxOYW1lKHIwKX0gSGlnaGAsXG4gICAgcmFua1ZhbHVlczogW3IwLCByMSwgcjJdLFxuICAgIHN1aXRWYWx1ZXM6IFtTVUlUX1BSSU9SSVRZW2MwLnN1aXRdLCBTVUlUX1BSSU9SSVRZW2MxLnN1aXRdLCBTVUlUX1BSSU9SSVRZW2MyLnN1aXRdXSxcbiAgICBoaWdoZXN0U3VpdCxcbiAgICBzdHJlbmd0aCxcbiAgfTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBIYW5kQ29tcGFyaXNvbiB7XG4gIC8qKiAxIGlmIGEgPiBiLCAtMSBpZiBiID4gYSwgMCBpZiBpbXBvc3NpYmxlIGlkZW50aWNhbCBkZWNrIHRpZSAqL1xuICB3aW5uZXI6IDEgfCAtMSB8IDA7XG4gIGRlY2lkZWRCeVN1aXQ6IGJvb2xlYW47XG4gIHdpbm5pbmdTdWl0OiBTdWl0IHwgbnVsbDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXBhcmVIYW5kcyhhOiBIYW5kRXZhbHVhdGlvbiwgYjogSGFuZEV2YWx1YXRpb24pOiBIYW5kQ29tcGFyaXNvbiB7XG4gIGlmIChhLmNhdGVnb3J5ICE9PSBiLmNhdGVnb3J5KSB7XG4gICAgcmV0dXJuIHsgd2lubmVyOiBhLmNhdGVnb3J5ID4gYi5jYXRlZ29yeSA/IDEgOiAtMSwgZGVjaWRlZEJ5U3VpdDogZmFsc2UsIHdpbm5pbmdTdWl0OiBudWxsIH07XG4gIH1cbiAgY29uc3QgbGVuID0gTWF0aC5tYXgoYS5yYW5rVmFsdWVzLmxlbmd0aCwgYi5yYW5rVmFsdWVzLmxlbmd0aCk7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbGVuOyBpKyspIHtcbiAgICBjb25zdCB2YSA9IGEucmFua1ZhbHVlc1tpXSA/PyAwO1xuICAgIGNvbnN0IHZiID0gYi5yYW5rVmFsdWVzW2ldID8/IDA7XG4gICAgaWYgKHZhICE9PSB2Yikge1xuICAgICAgcmV0dXJuIHsgd2lubmVyOiB2YSA+IHZiID8gMSA6IC0xLCBkZWNpZGVkQnlTdWl0OiBmYWxzZSwgd2lubmluZ1N1aXQ6IG51bGwgfTtcbiAgICB9XG4gIH1cbiAgLy8gRXhhY3QgcmFuayB0aWUgLT4gYnJlYWsgYnkgaGlnaGVzdCByYW5raW5nIHN1aXQgKFNwYWRlcyA+IEhlYXJ0cyA+IERpYW1vbmRzID4gQ2x1YnMpXG4gIGNvbnN0IHNMZW4gPSBNYXRoLm1heChhLnN1aXRWYWx1ZXMubGVuZ3RoLCBiLnN1aXRWYWx1ZXMubGVuZ3RoKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBzTGVuOyBpKyspIHtcbiAgICBjb25zdCBzYSA9IGEuc3VpdFZhbHVlc1tpXSA/PyAwO1xuICAgIGNvbnN0IHNiID0gYi5zdWl0VmFsdWVzW2ldID8/IDA7XG4gICAgaWYgKHNhICE9PSBzYikge1xuICAgICAgY29uc3Qgd2lubmVyID0gc2EgPiBzYiA/IDEgOiAtMTtcbiAgICAgIGNvbnN0IHdpblN1aXQgPSB3aW5uZXIgPT09IDEgPyBhLmhpZ2hlc3RTdWl0IDogYi5oaWdoZXN0U3VpdDtcbiAgICAgIHJldHVybiB7IHdpbm5lciwgZGVjaWRlZEJ5U3VpdDogdHJ1ZSwgd2lubmluZ1N1aXQ6IHdpblN1aXQgfTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHsgd2lubmVyOiAwLCBkZWNpZGVkQnlTdWl0OiBmYWxzZSwgd2lubmluZ1N1aXQ6IG51bGwgfTtcbn1cbiIsICJpbXBvcnQgeyBldmFsdWF0ZUhhbmQgfSBmcm9tICcuL3J1bGVzJztcbmltcG9ydCB7IEFJUGVyc29uYWxpdHksIFBsYXllclNlYXQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IHR5cGUgQUlBY3Rpb25UeXBlID0gJ3BlZWtfYW5kX2FjdCcgfCAnY2FsbCcgfCAncmFpc2UnIHwgJ2ZvbGQnIHwgJ3Nob3cnIHwgJ3NpZGVzaG93JztcblxuZXhwb3J0IGludGVyZmFjZSBBSURlY2lzaW9uIHtcbiAgcGVla0ZpcnN0OiBib29sZWFuO1xuICBhY3Rpb246ICdjYWxsJyB8ICdyYWlzZScgfCAnZm9sZCcgfCAnc2hvdycgfCAnc2lkZXNob3cnO1xufVxuXG5pbnRlcmZhY2UgUGVyc29uYWxpdHlQcm9maWxlIHtcbiAgYmxpbmRNYXhUdXJuczogbnVtYmVyO1xuICBibGluZFJhaXNlQ2hhbmNlOiBudW1iZXI7XG4gIGZvbGRUaHJlc2hvbGQ6IG51bWJlcjtcbiAgcmFpc2VUaHJlc2hvbGQ6IG51bWJlcjtcbiAgYmx1ZmZDaGFuY2U6IG51bWJlcjtcbiAgc2hvd0FnZ3Jlc3Npb246IG51bWJlcjtcbn1cblxuY29uc3QgUFJPRklMRVM6IFJlY29yZDxBSVBlcnNvbmFsaXR5LCBQZXJzb25hbGl0eVByb2ZpbGU+ID0ge1xuICBjYWxjdWxhdGVkOiB7XG4gICAgYmxpbmRNYXhUdXJuczogMSxcbiAgICBibGluZFJhaXNlQ2hhbmNlOiAwLjEyLFxuICAgIGZvbGRUaHJlc2hvbGQ6IDAuMjcsXG4gICAgcmFpc2VUaHJlc2hvbGQ6IDAuNjIsXG4gICAgYmx1ZmZDaGFuY2U6IDAuMDgsXG4gICAgc2hvd0FnZ3Jlc3Npb246IDAuNDUsXG4gIH0sXG4gIGJvbGQ6IHtcbiAgICBibGluZE1heFR1cm5zOiAzLFxuICAgIGJsaW5kUmFpc2VDaGFuY2U6IDAuMzQsXG4gICAgZm9sZFRocmVzaG9sZDogMC4xOSxcbiAgICByYWlzZVRocmVzaG9sZDogMC41MCxcbiAgICBibHVmZkNoYW5jZTogMC4yMixcbiAgICBzaG93QWdncmVzc2lvbjogMC42MCxcbiAgfSxcbiAgdHJpY2t5OiB7XG4gICAgYmxpbmRNYXhUdXJuczogMixcbiAgICBibGluZFJhaXNlQ2hhbmNlOiAwLjI0LFxuICAgIGZvbGRUaHJlc2hvbGQ6IDAuMjMsXG4gICAgcmFpc2VUaHJlc2hvbGQ6IDAuNTYsXG4gICAgYmx1ZmZDaGFuY2U6IDAuMzAsXG4gICAgc2hvd0FnZ3Jlc3Npb246IDAuNTAsXG4gIH0sXG4gIHN0ZWFkeToge1xuICAgIGJsaW5kTWF4VHVybnM6IDIsXG4gICAgYmxpbmRSYWlzZUNoYW5jZTogMC4xNixcbiAgICBmb2xkVGhyZXNob2xkOiAwLjI1LFxuICAgIHJhaXNlVGhyZXNob2xkOiAwLjU4LFxuICAgIGJsdWZmQ2hhbmNlOiAwLjE0LFxuICAgIHNob3dBZ2dyZXNzaW9uOiAwLjUyLFxuICB9LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGRlY2lkZUFJQWN0aW9uKFxuICBzZWF0OiBQbGF5ZXJTZWF0LFxuICBjb250ZXh0OiB7XG4gICAgY3VycmVudFN0YWtlOiBudW1iZXI7XG4gICAgbWF4U3Rha2U6IG51bWJlcjtcbiAgICBwb3Q6IG51bWJlcjtcbiAgICBhY3RpdmVQbGF5ZXJzQ291bnQ6IG51bWJlcjtcbiAgICBjYW5TaWRlU2hvdzogYm9vbGVhbjtcbiAgICBiZXR0aW5nUm91bmQ6IG51bWJlcjtcbiAgfVxuKTogQUlEZWNpc2lvbiB7XG4gIGNvbnN0IHByb2ZpbGUgPSBQUk9GSUxFU1tzZWF0LnBlcnNvbmFsaXR5ID8/ICdjYWxjdWxhdGVkJ107XG4gIGNvbnN0IHJvbGwgPSBNYXRoLnJhbmRvbSgpO1xuXG4gIC8vIERlY2lkZSB3aGV0aGVyIHRvIHN0YXkgQmxpbmQgb3IgUGVlayBmaXJzdFxuICBsZXQgcGVla0ZpcnN0ID0gZmFsc2U7XG4gIGlmICghc2VhdC5pc1NlZW4pIHtcbiAgICBjb25zdCBzdGFrZVByZXNzdXJlID0gY29udGV4dC5jdXJyZW50U3Rha2UgLyBNYXRoLm1heCgxLCBzZWF0LmNoaXBzKTtcbiAgICBpZiAoXG4gICAgICBzZWF0LmJsaW5kVHVybnMgPj0gcHJvZmlsZS5ibGluZE1heFR1cm5zIHx8XG4gICAgICBzdGFrZVByZXNzdXJlID4gMC4xOCB8fFxuICAgICAgKGNvbnRleHQuYWN0aXZlUGxheWVyc0NvdW50ID09PSAyICYmIGNvbnRleHQuYmV0dGluZ1JvdW5kID49IDMgJiYgcm9sbCA8IDAuNjUpXG4gICAgKSB7XG4gICAgICBwZWVrRmlyc3QgPSB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTdGF5IGJsaW5kIVxuICAgICAgaWYgKGNvbnRleHQuYWN0aXZlUGxheWVyc0NvdW50ID09PSAyICYmIGNvbnRleHQuYmV0dGluZ1JvdW5kID49IDQgJiYgcm9sbCA8IDAuMzUpIHtcbiAgICAgICAgcmV0dXJuIHsgcGVla0ZpcnN0OiBmYWxzZSwgYWN0aW9uOiAnc2hvdycgfTtcbiAgICAgIH1cbiAgICAgIGlmIChcbiAgICAgICAgY29udGV4dC5jdXJyZW50U3Rha2UgKiAyIDw9IGNvbnRleHQubWF4U3Rha2UgJiZcbiAgICAgICAgc2VhdC5jaGlwcyA+PSBjb250ZXh0LmN1cnJlbnRTdGFrZSAmJlxuICAgICAgICByb2xsIDwgcHJvZmlsZS5ibGluZFJhaXNlQ2hhbmNlXG4gICAgICApIHtcbiAgICAgICAgcmV0dXJuIHsgcGVla0ZpcnN0OiBmYWxzZSwgYWN0aW9uOiAncmFpc2UnIH07XG4gICAgICB9XG4gICAgICByZXR1cm4geyBwZWVrRmlyc3Q6IGZhbHNlLCBhY3Rpb246ICdjYWxsJyB9O1xuICAgIH1cbiAgfVxuXG4gIC8vIEV2YWx1YXRlIGFjdHVhbCBoYW5kIG5vdyB0aGF0IEFJIGlzIFNlZW4gKG9yIGFib3V0IHRvIHBlZWspXG4gIGNvbnN0IGV2YWxIYW5kID0gZXZhbHVhdGVIYW5kKHNlYXQuY2FyZHMpO1xuICBjb25zdCBzID0gZXZhbEhhbmQuc3RyZW5ndGg7XG4gIGNvbnN0IHN0YWtlUmF0aW8gPSBjb250ZXh0LmN1cnJlbnRTdGFrZSAvIE1hdGgubWF4KDEsIHNlYXQuY2hpcHMpO1xuXG4gIC8vIElmIDIgcGxheWVycyByZW1haW4sIGNvbnNpZGVyIGNhbGxpbmcgU2hvd1xuICBpZiAoY29udGV4dC5hY3RpdmVQbGF5ZXJzQ291bnQgPT09IDIpIHtcbiAgICBjb25zdCBzaG93Q2hhbmNlID1cbiAgICAgIGNvbnRleHQuYmV0dGluZ1JvdW5kID49IDNcbiAgICAgICAgPyBwcm9maWxlLnNob3dBZ2dyZXNzaW9uICsgKHMgPiAwLjQ1ID8gMC4yNSA6IDAuMDUpXG4gICAgICAgIDogcyA+IDAuMzUgJiYgY29udGV4dC5iZXR0aW5nUm91bmQgPj0gMlxuICAgICAgICAgID8gMC4yOFxuICAgICAgICAgIDogMC4wODtcbiAgICBpZiAoY29udGV4dC5wb3QgPj0gMTIwICYmIHJvbGwgPCBzaG93Q2hhbmNlKSB7XG4gICAgICByZXR1cm4geyBwZWVrRmlyc3QsIGFjdGlvbjogJ3Nob3cnIH07XG4gICAgfVxuICB9XG5cbiAgLy8gQ29uc2lkZXIgU2lkZSBTaG93IHdoZW4gMysgcGxheWVycyByZW1haW4gYW5kIHByZXZpb3VzIGFjdGl2ZSBwbGF5ZXIgaXMgU2VlblxuICBpZiAoXG4gICAgY29udGV4dC5jYW5TaWRlU2hvdyAmJlxuICAgIGNvbnRleHQuYmV0dGluZ1JvdW5kID49IDIgJiZcbiAgICBzID49IDAuMzAgJiZcbiAgICBzIDw9IDAuNjggJiZcbiAgICByb2xsIDwgMC4zMlxuICApIHtcbiAgICByZXR1cm4geyBwZWVrRmlyc3QsIGFjdGlvbjogJ3NpZGVzaG93JyB9O1xuICB9XG5cbiAgLy8gU3Ryb25nIGhhbmQgLT4gUmFpc2Ugb3IgQ2FsbFxuICBpZiAocyA+PSBwcm9maWxlLnJhaXNlVGhyZXNob2xkKSB7XG4gICAgY29uc3QgY2FuUmFpc2UgPVxuICAgICAgY29udGV4dC5jdXJyZW50U3Rha2UgKiAyIDw9IGNvbnRleHQubWF4U3Rha2UgJiYgc2VhdC5jaGlwcyA+PSBjb250ZXh0LmN1cnJlbnRTdGFrZSAqIDI7XG4gICAgaWYgKGNhblJhaXNlICYmIHJvbGwgPCAwLjU4KSB7XG4gICAgICByZXR1cm4geyBwZWVrRmlyc3QsIGFjdGlvbjogJ3JhaXNlJyB9O1xuICAgIH1cbiAgICByZXR1cm4geyBwZWVrRmlyc3QsIGFjdGlvbjogJ2NhbGwnIH07XG4gIH1cblxuICAvLyBNZWRpdW0gaGFuZCAtPiBDYWxsIChvY2Nhc2lvbmFsbHkgYmx1ZmYtcmFpc2UpXG4gIGlmIChzID49IHByb2ZpbGUuZm9sZFRocmVzaG9sZCkge1xuICAgIGlmIChzdGFrZVJhdGlvID4gMC4zOCAmJiBzIDwgMC40MCAmJiByb2xsIDwgMC41NSkge1xuICAgICAgcmV0dXJuIHsgcGVla0ZpcnN0LCBhY3Rpb246ICdmb2xkJyB9O1xuICAgIH1cbiAgICBjb25zdCBjYW5SYWlzZSA9XG4gICAgICBjb250ZXh0LmN1cnJlbnRTdGFrZSAqIDIgPD0gY29udGV4dC5tYXhTdGFrZSAmJiBzZWF0LmNoaXBzID49IGNvbnRleHQuY3VycmVudFN0YWtlICogMjtcbiAgICBpZiAoY2FuUmFpc2UgJiYgcm9sbCA8IHByb2ZpbGUuYmx1ZmZDaGFuY2UgKiAwLjUpIHtcbiAgICAgIHJldHVybiB7IHBlZWtGaXJzdCwgYWN0aW9uOiAncmFpc2UnIH07XG4gICAgfVxuICAgIHJldHVybiB7IHBlZWtGaXJzdCwgYWN0aW9uOiAnY2FsbCcgfTtcbiAgfVxuXG4gIC8vIFdlYWsgaGFuZCAtPiBGb2xkIG9yIG9jY2FzaW9uYWwgYmx1ZmZcbiAgaWYgKHJvbGwgPCBwcm9maWxlLmJsdWZmQ2hhbmNlICYmIHN0YWtlUmF0aW8gPCAwLjIwICYmIGNvbnRleHQuYmV0dGluZ1JvdW5kIDw9IDIpIHtcbiAgICByZXR1cm4geyBwZWVrRmlyc3QsIGFjdGlvbjogJ2NhbGwnIH07XG4gIH1cbiAgcmV0dXJuIHsgcGVla0ZpcnN0LCBhY3Rpb246ICdmb2xkJyB9O1xufVxuIiwgImltcG9ydCB7IFBlcnNpc3RlbnRTdGF0cyB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdyb3lhbF9mbHVzaF90aHJlZV9zdGF0c192MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NUQVRTOiBQZXJzaXN0ZW50U3RhdHMgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJlc3RCYW5rcm9sbDogMTAwMCxcbiAgaGFuZHNXb246IDAsXG4gIGhhbmRzUGxheWVkOiAwLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBtZW1GYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbEZhbGxiYWNrKGtleTogc3RyaW5nKTogdW5rbm93biB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gICAgcmV0dXJuIHJhdyA/IEpTT04ucGFyc2UocmF3KSA6IG51bGw7XG4gIH0gY2F0Y2gge1xuICAgIGNvbnN0IHJhdyA9IG1lbUZhbGxiYWNrLmdldChrZXkpO1xuICAgIHJldHVybiByYXcgPyBKU09OLnBhcnNlKHJhdykgOiBudWxsO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxGYWxsYmFjayhrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgfSBjYXRjaCB7XG4gICAgbWVtRmFsbGJhY2suc2V0KGtleSwgc2VyaWFsaXplZCk7XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0cygpOiBQcm9taXNlPFBlcnNpc3RlbnRTdGF0cz4ge1xuICBsZXQgcmF3OiB1bmtub3duID0gbnVsbDtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICB0cnkge1xuICAgIGlmIChzdG9yYWdlKSB7XG4gICAgICByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldChTVE9SQUdFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJhdyA9IHJlYWRMb2NhbEZhbGxiYWNrKFNUT1JBR0VfS0VZKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIHJhdyA9IG51bGw7XG4gIH1cblxuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU1RBVFMgfTtcbiAgfVxuXG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGJlc3RCYW5rcm9sbDpcbiAgICAgIHR5cGVvZiBvYmouYmVzdEJhbmtyb2xsID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RCYW5rcm9sbClcbiAgICAgICAgPyBNYXRoLm1heCgwLCBvYmouYmVzdEJhbmtyb2xsKVxuICAgICAgICA6IERFRkFVTFRfU1RBVFMuYmVzdEJhbmtyb2xsLFxuICAgIGhhbmRzV29uOlxuICAgICAgdHlwZW9mIG9iai5oYW5kc1dvbiA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5oYW5kc1dvbilcbiAgICAgICAgPyBNYXRoLm1heCgwLCBvYmouaGFuZHNXb24pXG4gICAgICAgIDogREVGQVVMVF9TVEFUUy5oYW5kc1dvbixcbiAgICBoYW5kc1BsYXllZDpcbiAgICAgIHR5cGVvZiBvYmouaGFuZHNQbGF5ZWQgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmouaGFuZHNQbGF5ZWQpXG4gICAgICAgID8gTWF0aC5tYXgoMCwgb2JqLmhhbmRzUGxheWVkKVxuICAgICAgICA6IERFRkFVTFRfU1RBVFMuaGFuZHNQbGF5ZWQsXG4gICAgbXV0ZWQ6IHR5cGVvZiBvYmoubXV0ZWQgPT09ICdib29sZWFuJyA/IG9iai5tdXRlZCA6IERFRkFVTFRfU1RBVFMubXV0ZWQsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYXZlU3RhdHMoc3RhdHM6IFBlcnNpc3RlbnRTdGF0cyk6IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIHN0YXRzKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH0gZWxzZSB7XG4gICAgd3JpdGVMb2NhbEZhbGxiYWNrKFNUT1JBR0VfS0VZLCBzdGF0cyk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0U3RhdHM6ICgpID0+IFBlcnNpc3RlbnRTdGF0cyk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIFtTVE9SQUdFX0tFWV06IGdldFN0YXRzKCksXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIiwgImltcG9ydCB7IEFJRGVjaXNpb24sIGRlY2lkZUFJQWN0aW9uIH0gZnJvbSAnLi9haSc7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IERFRkFVTFRfU1RBVFMsIGxvYWRTdGF0cywgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRzIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBSZW5kZXJTdGF0ZSwgVGFibGVSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHtcbiAgY29tcGFyZUhhbmRzLFxuICBjcmVhdGVEZWNrLFxuICBldmFsdWF0ZUhhbmQsXG4gIHNodWZmbGVEZWNrLFxuICBTVUlUX0xBQkVMLFxuICBTVUlUX1NZTUJPTCxcbn0gZnJvbSAnLi9ydWxlcyc7XG5pbXBvcnQge1xuICBBSVBlcnNvbmFsaXR5LFxuICBEZWFsaW5nQ2FyZEFuaW0sXG4gIEZseWluZ0NoaXAsXG4gIEdhbWVTbmFwc2hvdCxcbiAgSGFuZEV2YWx1YXRpb24sXG4gIFBlcnNpc3RlbnRTdGF0cyxcbiAgUGxheWVyU2VhdCxcbiAgUm91bmRQaGFzZSxcbiAgU2hvd2Rvd25SZXN1bHQsXG4gIFN1aXQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVEFSVElOR19DSElQUyA9IDEwMDA7XG5jb25zdCBBTlRFX0FNT1VOVCA9IDEwO1xuY29uc3QgSU5JVElBTF9TVEFLRSA9IDIwOyAvLyBTZWVuIGJldDsgQmxpbmQgcGF5cyBoYWxmICgxMClcbmNvbnN0IE1BWF9TVEFLRSA9IDMyMDtcbmNvbnN0IFBPVF9BVVRPX1NIT1dET1dOX0xJTUlUID0gMjQwMDtcblxuZXhwb3J0IGludGVyZmFjZSBVSVN0YXRlVmlldyB7XG4gIHBoYXNlOiBSb3VuZFBoYXNlO1xuICByb3VuZDogbnVtYmVyO1xuICBwb3Q6IG51bWJlcjtcbiAgY3VycmVudFN0YWtlOiBudW1iZXI7XG4gIHBsYXllckNoaXBzOiBudW1iZXI7XG4gIHBsYXllcklzU2VlbjogYm9vbGVhbjtcbiAgcGxheWVySXNGb2xkZWQ6IGJvb2xlYW47XG4gIHBsYXllckhhbmRMYWJlbDogc3RyaW5nO1xuICBpc1BsYXllclR1cm46IGJvb2xlYW47XG4gIGFjdGl2ZVNlYXROYW1lOiBzdHJpbmc7XG4gIGxhc3RFdmVudE1lc3NhZ2U6IHN0cmluZztcbiAgY2FuUGVlazogYm9vbGVhbjtcbiAgY2FuQmV0OiBib29sZWFuO1xuICBiZXRDb3N0OiBudW1iZXI7XG4gIGJldExhYmVsOiBzdHJpbmc7XG4gIGNhblJhaXNlOiBib29sZWFuO1xuICByYWlzZUNvc3Q6IG51bWJlcjtcbiAgY2FuRm9sZDogYm9vbGVhbjtcbiAgY2FuU2hvdzogYm9vbGVhbjtcbiAgc2hvd0Nvc3Q6IG51bWJlcjtcbiAgY2FuU2lkZVNob3c6IGJvb2xlYW47XG4gIHNpZGVTaG93Q29zdDogbnVtYmVyO1xuICBzaG93ZG93bjogU2hvd2Rvd25SZXN1bHQgfCBudWxsO1xuICBwbGF5ZXJCdXN0ZWQ6IGJvb2xlYW47XG4gIGFsbE9wcG9uZW50c0J1c3RlZDogYm9vbGVhbjtcbiAgc3RhdHVzTWVzc2FnZTogc3RyaW5nO1xuICBzdGF0czogUGVyc2lzdGVudFN0YXRzO1xufVxuXG5leHBvcnQgY2xhc3MgUG9rZXJUYWJsZUdhbWUge1xuICBwcml2YXRlIHJlbmRlcmVyOiBUYWJsZVJlbmRlcmVyO1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgb25VSUNoYW5nZTogKHZpZXc6IFVJU3RhdGVWaWV3KSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgcGhhc2U6IFJvdW5kUGhhc2UgPSAndGl0bGUnO1xuICBwcml2YXRlIHNlYXRzOiBQbGF5ZXJTZWF0W10gPSBbXTtcbiAgcHJpdmF0ZSBwb3QgPSAwO1xuICBwcml2YXRlIGRpc3BsYXlQb3QgPSAwO1xuICBwcml2YXRlIHBvdFB1bHNlID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50U3Rha2UgPSBJTklUSUFMX1NUQUtFO1xuICBwcml2YXRlIGFjdGl2ZVNlYXQgPSAwO1xuICBwcml2YXRlIGRlYWxlclNlYXQgPSAwO1xuICBwcml2YXRlIHJvdW5kID0gMDtcbiAgcHJpdmF0ZSBiZXR0aW5nVHVybnNJblJvdW5kID0gMDtcbiAgcHJpdmF0ZSBsYXN0QWN0b3JTZWF0ID0gLTE7XG5cbiAgcHJpdmF0ZSBmbHlpbmdDaGlwczogRmx5aW5nQ2hpcFtdID0gW107XG4gIHByaXZhdGUgbmV4dENoaXBJZCA9IDE7XG4gIHByaXZhdGUgZGVhbGluZ0NhcmRzOiBEZWFsaW5nQ2FyZEFuaW1bXSA9IFtdO1xuICBwcml2YXRlIHNob3dkb3duOiBTaG93ZG93blJlc3VsdCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBlbmRpbmdTaG93ZG93bldpbm5lcjogUGxheWVyU2VhdCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBlbmRpbmdTaG93ZG93blJlc3VsdDogU2hvd2Rvd25SZXN1bHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzaG93ZG93blN0YWdlOiAnbm9uZScgfCAncmV2ZWFsaW5nJyB8ICdwYXlvdXQnID0gJ25vbmUnO1xuICBwcml2YXRlIHNpZGVTaG93QmFubmVyOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzaWRlU2hvd1RpbWVyID0gMDtcblxuICBwcml2YXRlIGFpVGltZXIgPSAwO1xuICBwcml2YXRlIGFpVHVybkR1cmF0aW9uID0gMS4yNTtcbiAgcHJpdmF0ZSBwZW5kaW5nQUlEZWNpc2lvbjogQUlEZWNpc2lvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHR1cm5UcmFuc2l0aW9uVGltZXIgPSAwO1xuICBwcml2YXRlIHBoYXNlVGltZXIgPSAwO1xuICBwcml2YXRlIHBlZWtQcm9tcHRBbHBoYSA9IDA7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhdHVzTWVzc2FnZSA9ICcnO1xuICBwcml2YXRlIGxhc3RFdmVudE1lc3NhZ2UgPSAnJztcbiAgcHJpdmF0ZSBzdGF0czogUGVyc2lzdGVudFN0YXRzID0geyAuLi5ERUZBVUxUX1NUQVRTIH07XG4gIHByaXZhdGUgaXNUb3VjaERldmljZSA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHJlbmRlcmVyOiBUYWJsZVJlbmRlcmVyLFxuICAgIGF1ZGlvOiBBdWRpb01hbmFnZXIsXG4gICAgb25VSUNoYW5nZTogKHZpZXc6IFVJU3RhdGVWaWV3KSA9PiB2b2lkXG4gICkge1xuICAgIHRoaXMucmVuZGVyZXIgPSByZW5kZXJlcjtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5vblVJQ2hhbmdlID0gb25VSUNoYW5nZTtcbiAgICB0aGlzLmlzVG91Y2hEZXZpY2UgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgICh3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgfHwgJ29udG91Y2hzdGFydCcgaW4gd2luZG93KTtcbiAgICB0aGlzLmluaXRTZWF0cygpO1xuICAgIHRoaXMuaHlkcmF0ZVN0YXRzKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTdGF0cygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLnN0YXRzID0gYXdhaXQgbG9hZFN0YXRzKCk7XG4gICAgdGhpcy5hdWRpby5pbml0KHRoaXMuc3RhdHMubXV0ZWQpO1xuICAgIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zdGF0cyk7XG4gICAgdGhpcy5lbWl0VUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU2VhdChcbiAgICBpbmRleDogbnVtYmVyLFxuICAgIG5hbWU6IHN0cmluZyxcbiAgICBpc0h1bWFuOiBib29sZWFuLFxuICAgIGF2YXRhckluZGV4OiBudW1iZXIsXG4gICAgcGVyc29uYWxpdHk/OiBBSVBlcnNvbmFsaXR5XG4gICk6IFBsYXllclNlYXQge1xuICAgIHJldHVybiB7XG4gICAgICBpbmRleCxcbiAgICAgIG5hbWUsXG4gICAgICBpc0h1bWFuLFxuICAgICAgYXZhdGFySW5kZXgsXG4gICAgICBwZXJzb25hbGl0eSxcbiAgICAgIGNoaXBzOiBTVEFSVElOR19DSElQUyxcbiAgICAgIGNhcmRzOiBbXSxcbiAgICAgIGlzU2VlbjogZmFsc2UsXG4gICAgICBpc0ZvbGRlZDogZmFsc2UsXG4gICAgICBpc091dDogZmFsc2UsXG4gICAgICBpc0FsbEluOiBmYWxzZSxcbiAgICAgIGN1cnJlbnRSb3VuZEJldDogMCxcbiAgICAgIGxhc3RBY3Rpb246ICcnLFxuICAgICAgbGFzdEFjdGlvblRpbWVyOiAwLFxuICAgICAgbGFzdEFjdGlvbkFnZTogMCxcbiAgICAgIGJsaW5kVHVybnM6IDAsXG4gICAgICBjYXJkRmxpcDogWzAsIDAsIDBdLFxuICAgICAgY2FyZEZsaXBEZWxheTogWzAsIDAsIDBdLFxuICAgICAgY2FyZExhbmRBbmltOiBbMCwgMCwgMF0sXG4gICAgICB0dXJuR2xvdzogMCxcbiAgICAgIGZvbGRGYWRlOiAwLFxuICAgICAgZGlzcGxheUNoaXBzOiBTVEFSVElOR19DSElQUyxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0U2VhdHMoKTogdm9pZCB7XG4gICAgLy8gQ2xvY2t3aXNlIGFyb3VuZCB0aGUgdGFibGU6IEJvdHRvbSAoWW91KSAtPiBMZWZ0IChFdmVseW4pIC0+IFRvcC1MZWZ0IChNYXJjdXMpIC0+IFRvcC1SaWdodCAoSnVsaWFuKSAtPiBSaWdodCAoTmFkaWEpXG4gICAgdGhpcy5zZWF0cyA9IFtcbiAgICAgIHRoaXMuY3JlYXRlU2VhdCgwLCAnWW91JywgdHJ1ZSwgMCksXG4gICAgICB0aGlzLmNyZWF0ZVNlYXQoMSwgJ0V2ZWx5bicsIGZhbHNlLCAxLCAnY2FsY3VsYXRlZCcpLFxuICAgICAgdGhpcy5jcmVhdGVTZWF0KDIsICdNYXJjdXMnLCBmYWxzZSwgMiwgJ2JvbGQnKSxcbiAgICAgIHRoaXMuY3JlYXRlU2VhdCgzLCAnSnVsaWFuJywgZmFsc2UsIDQsICdzdGVhZHknKSxcbiAgICAgIHRoaXMuY3JlYXRlU2VhdCg0LCAnTmFkaWEnLCBmYWxzZSwgMywgJ3RyaWNreScpLFxuICAgIF07XG4gIH1cblxuICBwcml2YXRlIHNldFNlYXRBY3Rpb24oc2VhdDogUGxheWVyU2VhdCwgbGFiZWw6IHN0cmluZywgZHVyYXRpb246IG51bWJlcik6IHZvaWQge1xuICAgIHNlYXQubGFzdEFjdGlvbiA9IGxhYmVsO1xuICAgIHNlYXQubGFzdEFjdGlvblRpbWVyID0gZHVyYXRpb247XG4gICAgc2VhdC5sYXN0QWN0aW9uQWdlID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld01hdGNoKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdidXR0b25fY2xpY2snKTtcbiAgICB0aGlzLmluaXRTZWF0cygpO1xuICAgIHRoaXMucm91bmQgPSAwO1xuICAgIHRoaXMuZGVhbGVyU2VhdCA9IHRoaXMuc2VhdHMubGVuZ3RoIC0gMTsgLy8gQWR2YW5jZXMgdG8gMCBvbiByb3VuZCAxXG4gICAgdGhpcy5zdGFydE5leHRSb3VuZCgpO1xuICB9XG5cbiAgcHVibGljIHJlYnV5UGxheWVyKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjaGlwX3N0YWNrJyk7XG4gICAgY29uc3QgaHVtYW4gPSB0aGlzLnNlYXRzWzBdO1xuICAgIGh1bWFuLmNoaXBzID0gU1RBUlRJTkdfQ0hJUFM7XG4gICAgaHVtYW4uZGlzcGxheUNoaXBzID0gU1RBUlRJTkdfQ0hJUFM7XG4gICAgaHVtYW4uaXNPdXQgPSBmYWxzZTtcbiAgICAvLyBBbHNvIHRvcCB1cCBhbnkgYnVzdGVkIEFJcyBpZiBhbGwgb3Bwb25lbnRzIHdlcmUgYnVzdGVkXG4gICAgaWYgKHRoaXMuc2VhdHMuc2xpY2UoMSkuZXZlcnkoKHMpID0+IHMuY2hpcHMgPCBBTlRFX0FNT1VOVCkpIHtcbiAgICAgIHRoaXMuc2VhdHMuc2xpY2UoMSkuZm9yRWFjaCgocykgPT4ge1xuICAgICAgICBzLmNoaXBzID0gU1RBUlRJTkdfQ0hJUFM7XG4gICAgICAgIHMuZGlzcGxheUNoaXBzID0gU1RBUlRJTkdfQ0hJUFM7XG4gICAgICAgIHMuaXNPdXQgPSBmYWxzZTtcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnN0YXJ0TmV4dFJvdW5kKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXh0Um91bmQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBodW1hbiA9IHRoaXMuc2VhdHNbMF07XG4gICAgY29uc3QgYWN0aXZlT3Bwb25lbnRzID0gdGhpcy5zZWF0cy5zbGljZSgxKS5maWx0ZXIoKHMpID0+IHMuY2hpcHMgPj0gQU5URV9BTU9VTlQpO1xuXG4gICAgaWYgKGh1bWFuLmNoaXBzIDwgQU5URV9BTU9VTlQgfHwgYWN0aXZlT3Bwb25lbnRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5waGFzZSA9ICdtYXRjaF9vdmVyJztcbiAgICAgIHRoaXMuZW1pdFVJKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5yb3VuZCArPSAxO1xuICAgIHRoaXMucG90ID0gMDtcbiAgICB0aGlzLmRpc3BsYXlQb3QgPSAwO1xuICAgIHRoaXMucG90UHVsc2UgPSAwO1xuICAgIHRoaXMuY3VycmVudFN0YWtlID0gSU5JVElBTF9TVEFLRTtcbiAgICB0aGlzLmJldHRpbmdUdXJuc0luUm91bmQgPSAwO1xuICAgIHRoaXMubGFzdEFjdG9yU2VhdCA9IC0xO1xuICAgIHRoaXMuc2hvd2Rvd24gPSBudWxsO1xuICAgIHRoaXMucGVuZGluZ1Nob3dkb3duV2lubmVyID0gbnVsbDtcbiAgICB0aGlzLnBlbmRpbmdTaG93ZG93blJlc3VsdCA9IG51bGw7XG4gICAgdGhpcy5zaG93ZG93blN0YWdlID0gJ25vbmUnO1xuICAgIHRoaXMucGVuZGluZ0FJRGVjaXNpb24gPSBudWxsO1xuICAgIHRoaXMudHVyblRyYW5zaXRpb25UaW1lciA9IDA7XG4gICAgdGhpcy5wZWVrUHJvbXB0QWxwaGEgPSAwO1xuICAgIHRoaXMuc2lkZVNob3dCYW5uZXIgPSBudWxsO1xuICAgIHRoaXMuc2lkZVNob3dUaW1lciA9IDA7XG4gICAgdGhpcy5mbHlpbmdDaGlwcyA9IFtdO1xuICAgIHRoaXMuZGVhbGluZ0NhcmRzID0gW107XG5cbiAgICBjb25zdCBzZWF0Q291bnQgPSB0aGlzLnNlYXRzLmxlbmd0aDtcblxuICAgIC8vIEFkdmFuY2UgZGVhbGVyIHRvIG5leHQgZWxpZ2libGUgc2VhdFxuICAgIGZvciAobGV0IHN0ZXAgPSAxOyBzdGVwIDw9IHNlYXRDb3VudDsgc3RlcCsrKSB7XG4gICAgICBjb25zdCBjYW5kaWRhdGUgPSAodGhpcy5kZWFsZXJTZWF0ICsgc3RlcCkgJSBzZWF0Q291bnQ7XG4gICAgICBpZiAodGhpcy5zZWF0c1tjYW5kaWRhdGVdLmNoaXBzID49IEFOVEVfQU1PVU5UKSB7XG4gICAgICAgIHRoaXMuZGVhbGVyU2VhdCA9IGNhbmRpZGF0ZTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZGVjayA9IHNodWZmbGVEZWNrKGNyZWF0ZURlY2soKSk7XG4gICAgbGV0IGRlY2tJZHggPSAwO1xuICAgIGxldCBhbnRlU2VhdE9yZGVyID0gMDtcblxuICAgIGZvciAoY29uc3Qgc2VhdCBvZiB0aGlzLnNlYXRzKSB7XG4gICAgICBzZWF0LmNhcmRzID0gW107XG4gICAgICBzZWF0LmlzU2VlbiA9IGZhbHNlO1xuICAgICAgc2VhdC5pc0ZvbGRlZCA9IGZhbHNlO1xuICAgICAgc2VhdC5pc0FsbEluID0gZmFsc2U7XG4gICAgICBzZWF0LmN1cnJlbnRSb3VuZEJldCA9IDA7XG4gICAgICBzZWF0Lmxhc3RBY3Rpb24gPSAnJztcbiAgICAgIHNlYXQubGFzdEFjdGlvblRpbWVyID0gMDtcbiAgICAgIHNlYXQubGFzdEFjdGlvbkFnZSA9IDA7XG4gICAgICBzZWF0LmJsaW5kVHVybnMgPSAwO1xuICAgICAgc2VhdC5jYXJkRmxpcCA9IFswLCAwLCAwXTtcbiAgICAgIHNlYXQuY2FyZEZsaXBEZWxheSA9IFswLCAwLCAwXTtcbiAgICAgIHNlYXQuY2FyZExhbmRBbmltID0gWzAsIDAsIDBdO1xuICAgICAgc2VhdC50dXJuR2xvdyA9IDA7XG4gICAgICBzZWF0LmRpc3BsYXlDaGlwcyA9IHNlYXQuY2hpcHM7XG5cbiAgICAgIGlmIChzZWF0LmNoaXBzIDwgQU5URV9BTU9VTlQpIHtcbiAgICAgICAgc2VhdC5pc091dCA9IHRydWU7XG4gICAgICAgIHNlYXQuaXNGb2xkZWQgPSB0cnVlO1xuICAgICAgICBzZWF0LmZvbGRGYWRlID0gMTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlYXQuaXNPdXQgPSBmYWxzZTtcbiAgICAgICAgc2VhdC5mb2xkRmFkZSA9IDA7XG4gICAgICAgIC8vIENvbGxlY3QgYW50ZVxuICAgICAgICBzZWF0LmNoaXBzIC09IEFOVEVfQU1PVU5UO1xuICAgICAgICBzZWF0LmN1cnJlbnRSb3VuZEJldCArPSBBTlRFX0FNT1VOVDtcbiAgICAgICAgdGhpcy5wb3QgKz0gQU5URV9BTU9VTlQ7XG4gICAgICAgIHRoaXMuc2V0U2VhdEFjdGlvbihzZWF0LCBgQU5URSAke0FOVEVfQU1PVU5UfWAsIDEuNjUpO1xuICAgICAgICB0aGlzLnNwYXduQ2hpcEZsaWdodChzZWF0LmluZGV4LCAndG9fcG90JywgQU5URV9BTU9VTlQsIGFudGVTZWF0T3JkZXIgKiAwLjA4KTtcbiAgICAgICAgYW50ZVNlYXRPcmRlciArPSAxO1xuXG4gICAgICAgIC8vIERlYWwgMyBjYXJkc1xuICAgICAgICBzZWF0LmNhcmRzID0gW2RlY2tbZGVja0lkeCsrXSwgZGVja1tkZWNrSWR4KytdLCBkZWNrW2RlY2tJZHgrK11dO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYXVkaW8ucGxheSgnY2hpcF9jbGluaycpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2FyZF9zaHVmZmxlJyk7XG5cbiAgICAvLyBRdWV1ZSBkZWxpYmVyYXRlIG9uZS1ieS1vbmUgc3RhZ2dlcmVkIGRlYWxpbmcgYW5pbWF0aW9ucyBhZnRlciB0aGUgYW50ZSAmIHNodWZmbGUgYmVhdFxuICAgIGNvbnN0IGRlYWxTdGFydERlbGF5ID0gMC41NjtcbiAgICBjb25zdCBjYXJkU3RhZ2dlciA9IDAuMTI7XG4gICAgY29uc3QgY2FyZEZsaWdodER1cmF0aW9uID0gMC40MjtcbiAgICBsZXQgb3JkZXIgPSAwO1xuICAgIGZvciAobGV0IGNhcmRJZHggPSAwOyBjYXJkSWR4IDwgMzsgY2FyZElkeCsrKSB7XG4gICAgICBmb3IgKGxldCBzdGVwID0gMTsgc3RlcCA8PSBzZWF0Q291bnQ7IHN0ZXArKykge1xuICAgICAgICBjb25zdCBzSWR4ID0gKHRoaXMuZGVhbGVyU2VhdCArIHN0ZXApICUgc2VhdENvdW50O1xuICAgICAgICBjb25zdCBzZWF0ID0gdGhpcy5zZWF0c1tzSWR4XTtcbiAgICAgICAgaWYgKCFzZWF0LmlzT3V0KSB7XG4gICAgICAgICAgdGhpcy5kZWFsaW5nQ2FyZHMucHVzaCh7XG4gICAgICAgICAgICBzZWF0SW5kZXg6IHNJZHgsXG4gICAgICAgICAgICBjYXJkSW5kZXg6IGNhcmRJZHgsXG4gICAgICAgICAgICBwcm9ncmVzczogMCxcbiAgICAgICAgICAgIGRlbGF5OiBkZWFsU3RhcnREZWxheSArIG9yZGVyICogY2FyZFN0YWdnZXIsXG4gICAgICAgICAgICBkdXJhdGlvbjogY2FyZEZsaWdodER1cmF0aW9uLFxuICAgICAgICAgICAgYXJjSGVpZ2h0OiAyOCArIChvcmRlciAlIDMpICogNSxcbiAgICAgICAgICAgIHN0YXJ0Um90OiAtMC40MiArIChvcmRlciAlIDIgPT09IDAgPyAtMC4wOCA6IDAuMDgpLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIG9yZGVyICs9IDE7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnBoYXNlID0gJ2RlYWxpbmcnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9XG4gICAgICBkZWFsU3RhcnREZWxheSArIE1hdGgubWF4KDAsIG9yZGVyIC0gMSkgKiBjYXJkU3RhZ2dlciArIGNhcmRGbGlnaHREdXJhdGlvbiArIDAuMzY7XG4gICAgdGhpcy5hY3RpdmVTZWF0ID0gdGhpcy5maW5kTmV4dEFjdGl2ZVNlYXQodGhpcy5kZWFsZXJTZWF0KTtcbiAgICB0aGlzLmxhc3RFdmVudE1lc3NhZ2UgPSBgQW50ZSAke0FOVEVfQU1PVU5UfSBwb3N0ZWQgXHUyMDIyIERlYWxpbmcgY2FyZHNgO1xuICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9IGBSb3VuZCAke3RoaXMucm91bmR9IFx1MjAxNCBEZWFsaW5nIGNhcmRzLi4uYDtcbiAgICB0aGlzLmVtaXRVSSgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLnN0YXRzLm11dGVkID0gbXV0ZWQ7XG4gICAgc2F2ZVN0YXRzKHRoaXMuc3RhdHMpO1xuICAgIHRoaXMuZW1pdFVJKCk7XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHVibGljIHBlZWtIdW1hbkNhcmRzKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgaHVtYW4gPSB0aGlzLnNlYXRzWzBdO1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYmV0dGluZycgfHwgaHVtYW4uaXNTZWVuIHx8IGh1bWFuLmlzRm9sZGVkIHx8IGh1bWFuLmlzT3V0KSByZXR1cm47XG4gICAgaHVtYW4uaXNTZWVuID0gdHJ1ZTtcbiAgICBodW1hbi5jYXJkRmxpcERlbGF5ID0gWzAsIDAuMTEsIDAuMjJdO1xuICAgIHRoaXMuc2V0U2VhdEFjdGlvbihodW1hbiwgJ1BFRUtFRCcsIDEuOCk7XG4gICAgdGhpcy5sYXN0RXZlbnRNZXNzYWdlID0gJ1lvdSBwZWVrZWQgYXQgeW91ciBjYXJkcyAobm93IHBsYXlpbmcgU2VlbiknO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2FyZF9wZWVrJyk7XG4gICAgdGhpcy5lbWl0VUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBodW1hbkJldChyYWlzZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2JldHRpbmcnIHx8IHRoaXMuYWN0aXZlU2VhdCAhPT0gMCB8fCB0aGlzLnR1cm5UcmFuc2l0aW9uVGltZXIgPiAwKSByZXR1cm47XG4gICAgdGhpcy5leGVjdXRlQmV0QWN0aW9uKDAsIHJhaXNlKTtcbiAgfVxuXG4gIHB1YmxpYyBodW1hbkZvbGQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2JldHRpbmcnIHx8IHRoaXMuYWN0aXZlU2VhdCAhPT0gMCB8fCB0aGlzLnR1cm5UcmFuc2l0aW9uVGltZXIgPiAwKSByZXR1cm47XG4gICAgdGhpcy5leGVjdXRlRm9sZEFjdGlvbigwKTtcbiAgfVxuXG4gIHB1YmxpYyBodW1hblNob3coKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2JldHRpbmcnIHx8IHRoaXMuYWN0aXZlU2VhdCAhPT0gMCB8fCB0aGlzLnR1cm5UcmFuc2l0aW9uVGltZXIgPiAwKSByZXR1cm47XG4gICAgaWYgKHRoaXMuZ2V0QWN0aXZlU2VhdHMoKS5sZW5ndGggIT09IDIpIHJldHVybjtcbiAgICB0aGlzLmV4ZWN1dGVTaG93QWN0aW9uKDApO1xuICB9XG5cbiAgcHVibGljIGh1bWFuU2lkZVNob3coKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2JldHRpbmcnIHx8IHRoaXMuYWN0aXZlU2VhdCAhPT0gMCB8fCB0aGlzLnR1cm5UcmFuc2l0aW9uVGltZXIgPiAwKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLmNhblNlYXRSZXF1ZXN0U2lkZVNob3coMCkpIHJldHVybjtcbiAgICB0aGlzLmV4ZWN1dGVTaWRlU2hvd0FjdGlvbigwKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q2FsbENvc3Qoc2VhdDogUGxheWVyU2VhdCk6IG51bWJlciB7XG4gICAgY29uc3QgcmF3ID0gc2VhdC5pc1NlZW4gPyB0aGlzLmN1cnJlbnRTdGFrZSA6IE1hdGgubWF4KEFOVEVfQU1PVU5ULCBNYXRoLmZsb29yKHRoaXMuY3VycmVudFN0YWtlIC8gMikpO1xuICAgIHJldHVybiBNYXRoLm1pbihzZWF0LmNoaXBzLCByYXcpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRSYWlzZUNvc3Qoc2VhdDogUGxheWVyU2VhdCk6IG51bWJlciB7XG4gICAgY29uc3QgbmV4dFN0YWtlID0gTWF0aC5taW4oTUFYX1NUQUtFLCB0aGlzLmN1cnJlbnRTdGFrZSAqIDIpO1xuICAgIGNvbnN0IHJhdyA9IHNlYXQuaXNTZWVuID8gbmV4dFN0YWtlIDogTWF0aC5tYXgoQU5URV9BTU9VTlQsIE1hdGguZmxvb3IobmV4dFN0YWtlIC8gMikpO1xuICAgIHJldHVybiBNYXRoLm1pbihzZWF0LmNoaXBzLCByYXcpO1xuICB9XG5cbiAgcHJpdmF0ZSBjYW5TZWF0UmFpc2Uoc2VhdDogUGxheWVyU2VhdCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLmN1cnJlbnRTdGFrZSA+PSBNQVhfU1RBS0UpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBuZXh0U3Rha2UgPSBNYXRoLm1pbihNQVhfU1RBS0UsIHRoaXMuY3VycmVudFN0YWtlICogMik7XG4gICAgY29uc3QgcmVxdWlyZWQgPSBzZWF0LmlzU2VlbiA/IG5leHRTdGFrZSA6IE1hdGguZmxvb3IobmV4dFN0YWtlIC8gMik7XG4gICAgcmV0dXJuIHNlYXQuY2hpcHMgPj0gcmVxdWlyZWQ7XG4gIH1cblxuICBwcml2YXRlIGdldFByZXZpb3VzQWN0aXZlU2VhdChzZWF0SW5kZXg6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3QgbiA9IHRoaXMuc2VhdHMubGVuZ3RoO1xuICAgIGZvciAobGV0IHN0ZXAgPSAxOyBzdGVwIDwgbjsgc3RlcCsrKSB7XG4gICAgICBjb25zdCBwcmV2ID0gKHNlYXRJbmRleCAtIHN0ZXAgKyBuKSAlIG47XG4gICAgICBjb25zdCBzID0gdGhpcy5zZWF0c1twcmV2XTtcbiAgICAgIGlmICghcy5pc0ZvbGRlZCAmJiAhcy5pc091dCkgcmV0dXJuIHByZXY7XG4gICAgfVxuICAgIHJldHVybiAtMTtcbiAgfVxuXG4gIHByaXZhdGUgY2FuU2VhdFJlcXVlc3RTaWRlU2hvdyhzZWF0SW5kZXg6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlU2VhdHMoKTtcbiAgICBpZiAoYWN0aXZlLmxlbmd0aCA8IDMpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBzZWF0ID0gdGhpcy5zZWF0c1tzZWF0SW5kZXhdO1xuICAgIGlmICghc2VhdC5pc1NlZW4gfHwgc2VhdC5pc0ZvbGRlZCB8fCBzZWF0LmlzT3V0KSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgcHJldklkeCA9IHRoaXMuZ2V0UHJldmlvdXNBY3RpdmVTZWF0KHNlYXRJbmRleCk7XG4gICAgaWYgKHByZXZJZHggPCAwIHx8IHByZXZJZHggPT09IHNlYXRJbmRleCkgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiB0aGlzLnNlYXRzW3ByZXZJZHhdLmlzU2VlbjtcbiAgfVxuXG4gIHByaXZhdGUgZXhlY3V0ZUJldEFjdGlvbihzZWF0SW5kZXg6IG51bWJlciwgcmFpc2U6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzZWF0ID0gdGhpcy5zZWF0c1tzZWF0SW5kZXhdO1xuICAgIGNvbnN0IGFjdHVhbGx5UmFpc2UgPSByYWlzZSAmJiB0aGlzLmNhblNlYXRSYWlzZShzZWF0KTtcblxuICAgIGlmIChhY3R1YWxseVJhaXNlKSB7XG4gICAgICB0aGlzLmN1cnJlbnRTdGFrZSA9IE1hdGgubWluKE1BWF9TVEFLRSwgdGhpcy5jdXJyZW50U3Rha2UgKiAyKTtcbiAgICB9XG5cbiAgICBjb25zdCBjb3N0ID0gdGhpcy5nZXRDYWxsQ29zdChzZWF0KTtcbiAgICBzZWF0LmNoaXBzIC09IGNvc3Q7XG4gICAgc2VhdC5jdXJyZW50Um91bmRCZXQgKz0gY29zdDtcbiAgICB0aGlzLnBvdCArPSBjb3N0O1xuICAgIGlmICghc2VhdC5pc1NlZW4pIHNlYXQuYmxpbmRUdXJucyArPSAxO1xuICAgIGlmIChzZWF0LmNoaXBzID09PSAwKSBzZWF0LmlzQWxsSW4gPSB0cnVlO1xuXG4gICAgY29uc3QgcHJlZml4ID0gYWN0dWFsbHlSYWlzZSA/ICdSQUlTRScgOiBzZWF0LmlzU2VlbiA/ICdCRVQnIDogJ0JMSU5EJztcbiAgICB0aGlzLnNldFNlYXRBY3Rpb24oc2VhdCwgc2VhdC5pc0FsbEluID8gYEFMTC1JTiAke2Nvc3R9YCA6IGAke3ByZWZpeH0gJHtjb3N0fWAsIDIuMzUpO1xuICAgIHRoaXMubGFzdEFjdG9yU2VhdCA9IHNlYXRJbmRleDtcbiAgICB0aGlzLmJldHRpbmdUdXJuc0luUm91bmQgKz0gMTtcblxuICAgIGlmIChzZWF0LmlzQWxsSW4pIHtcbiAgICAgIHRoaXMubGFzdEV2ZW50TWVzc2FnZSA9IGAke3NlYXQubmFtZX0gd2VudCBBbGwtSW4gKCR7Y29zdH0pYDtcbiAgICB9IGVsc2UgaWYgKGFjdHVhbGx5UmFpc2UpIHtcbiAgICAgIHRoaXMubGFzdEV2ZW50TWVzc2FnZSA9IGAke3NlYXQubmFtZX0gcmFpc2VkIHRvICR7Y29zdH1gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxhc3RFdmVudE1lc3NhZ2UgPSBzZWF0LmlzU2VlblxuICAgICAgICA/IGAke3NlYXQubmFtZX0gYmV0ICR7Y29zdH1gXG4gICAgICAgIDogYCR7c2VhdC5uYW1lfSBiZXQgJHtjb3N0fSBCbGluZGA7XG4gICAgfVxuXG4gICAgdGhpcy5zcGF3bkNoaXBGbGlnaHQoc2VhdEluZGV4LCAndG9fcG90JywgY29zdCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KGFjdHVhbGx5UmFpc2UgPyAnY2hpcF9zdGFjaycgOiAnY2hpcF9jbGluaycpO1xuXG4gICAgLy8gQ2hlY2sgcG90IGxpbWl0IG9yIGFsbC1pbiBhdXRvLXNob3dkb3duXG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRBY3RpdmVTZWF0cygpO1xuICAgIGNvbnN0IG5vbkFsbEluID0gYWN0aXZlLmZpbHRlcigocykgPT4gIXMuaXNBbGxJbik7XG4gICAgaWYgKHRoaXMucG90ID49IFBPVF9BVVRPX1NIT1dET1dOX0xJTUlUIHx8IG5vbkFsbEluLmxlbmd0aCA8PSAxKSB7XG4gICAgICB0aGlzLnRyaWdnZXJTaG93ZG93bigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc2NoZWR1bGVOZXh0VHVybihzZWF0LmlzSHVtYW4gPyAwLjY1IDogMC45NSk7XG4gIH1cblxuICBwcml2YXRlIGV4ZWN1dGVGb2xkQWN0aW9uKHNlYXRJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2VhdCA9IHRoaXMuc2VhdHNbc2VhdEluZGV4XTtcbiAgICBzZWF0LmlzRm9sZGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNldFNlYXRBY3Rpb24oc2VhdCwgJ0ZPTEQnLCAyLjMpO1xuICAgIHRoaXMubGFzdEV2ZW50TWVzc2FnZSA9IGAke3NlYXQubmFtZX0gZm9sZGVkYDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2ZvbGQnKTtcblxuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlU2VhdHMoKTtcbiAgICBpZiAoYWN0aXZlLmxlbmd0aCA9PT0gMSkge1xuICAgICAgdGhpcy5hd2FyZEJ5Rm9sZChhY3RpdmVbMF0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnNjaGVkdWxlTmV4dFR1cm4oc2VhdC5pc0h1bWFuID8gMC42IDogMC44OCk7XG4gIH1cblxuICBwcml2YXRlIGV4ZWN1dGVTaG93QWN0aW9uKHNlYXRJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2VhdCA9IHRoaXMuc2VhdHNbc2VhdEluZGV4XTtcbiAgICBjb25zdCBjb3N0ID0gdGhpcy5nZXRDYWxsQ29zdChzZWF0KTtcbiAgICBzZWF0LmNoaXBzIC09IGNvc3Q7XG4gICAgc2VhdC5jdXJyZW50Um91bmRCZXQgKz0gY29zdDtcbiAgICB0aGlzLnBvdCArPSBjb3N0O1xuICAgIGlmIChzZWF0LmNoaXBzID09PSAwKSBzZWF0LmlzQWxsSW4gPSB0cnVlO1xuICAgIHRoaXMuc2V0U2VhdEFjdGlvbihzZWF0LCBgU0hPVyAke2Nvc3R9YCwgMi42KTtcbiAgICB0aGlzLmxhc3RFdmVudE1lc3NhZ2UgPSBgJHtzZWF0Lm5hbWV9IGNhbGxlZCBTaG93ICgke2Nvc3R9KWA7XG5cbiAgICB0aGlzLnNwYXduQ2hpcEZsaWdodChzZWF0SW5kZXgsICd0b19wb3QnLCBjb3N0KTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NoaXBfc3RhY2snKTtcbiAgICB0aGlzLnRyaWdnZXJTaG93ZG93bigpO1xuICB9XG5cbiAgcHJpdmF0ZSBleGVjdXRlU2lkZVNob3dBY3Rpb24oc2VhdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjaGFsbGVuZ2VyID0gdGhpcy5zZWF0c1tzZWF0SW5kZXhdO1xuICAgIGNvbnN0IHRhcmdldElkeCA9IHRoaXMuZ2V0UHJldmlvdXNBY3RpdmVTZWF0KHNlYXRJbmRleCk7XG4gICAgaWYgKHRhcmdldElkeCA8IDApIHJldHVybjtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLnNlYXRzW3RhcmdldElkeF07XG5cbiAgICBjb25zdCBjb3N0ID0gdGhpcy5nZXRDYWxsQ29zdChjaGFsbGVuZ2VyKTtcbiAgICBjaGFsbGVuZ2VyLmNoaXBzIC09IGNvc3Q7XG4gICAgY2hhbGxlbmdlci5jdXJyZW50Um91bmRCZXQgKz0gY29zdDtcbiAgICB0aGlzLnBvdCArPSBjb3N0O1xuICAgIGlmIChjaGFsbGVuZ2VyLmNoaXBzID09PSAwKSBjaGFsbGVuZ2VyLmlzQWxsSW4gPSB0cnVlO1xuICAgIHRoaXMuc3Bhd25DaGlwRmxpZ2h0KHNlYXRJbmRleCwgJ3RvX3BvdCcsIGNvc3QpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2hpcF9jbGluaycpO1xuXG4gICAgY29uc3QgZXZhbEEgPSBldmFsdWF0ZUhhbmQoY2hhbGxlbmdlci5jYXJkcyk7XG4gICAgY29uc3QgZXZhbEIgPSBldmFsdWF0ZUhhbmQodGFyZ2V0LmNhcmRzKTtcbiAgICBjb25zdCBjbXAgPSBjb21wYXJlSGFuZHMoZXZhbEEsIGV2YWxCKTtcblxuICAgIC8vIExvc2VyIG9mIFNpZGUgU2hvdyBmb2xkcyBpbW1lZGlhdGVseVxuICAgIGNvbnN0IGxvc2VyID0gY21wLndpbm5lciA+PSAwID8gdGFyZ2V0IDogY2hhbGxlbmdlcjtcbiAgICBjb25zdCB3aW5uZXIgPSBjbXAud2lubmVyID49IDAgPyBjaGFsbGVuZ2VyIDogdGFyZ2V0O1xuICAgIGxvc2VyLmlzRm9sZGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNldFNlYXRBY3Rpb24obG9zZXIsICdMT1NUIFNIT1cnLCAyLjYpO1xuICAgIHRoaXMuc2V0U2VhdEFjdGlvbih3aW5uZXIsICdXT04gU0hPVycsIDIuNik7XG5cbiAgICBjb25zdCB0aWVOb3RlID0gY21wLmRlY2lkZWRCeVN1aXQgJiYgY21wLndpbm5pbmdTdWl0XG4gICAgICA/IGAgKCR7U1VJVF9TWU1CT0xbY21wLndpbm5pbmdTdWl0XX0gdGllLWJyZWFrKWBcbiAgICAgIDogJyc7XG4gICAgdGhpcy5zaWRlU2hvd0Jhbm5lciA9IGBTaWRlIFNob3c6ICR7d2lubmVyLm5hbWV9IGRlZmVhdHMgJHtsb3Nlci5uYW1lfSR7dGllTm90ZX1gO1xuICAgIHRoaXMuc2lkZVNob3dUaW1lciA9IDIuNjtcbiAgICB0aGlzLmxhc3RFdmVudE1lc3NhZ2UgPSB0aGlzLnNpZGVTaG93QmFubmVyO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnZm9sZCcpO1xuXG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRBY3RpdmVTZWF0cygpO1xuICAgIGlmIChhY3RpdmUubGVuZ3RoID09PSAxKSB7XG4gICAgICB0aGlzLmF3YXJkQnlGb2xkKGFjdGl2ZVswXSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5waGFzZSA9ICdzaWRlc2hvdyc7XG4gICAgdGhpcy5waGFzZVRpbWVyID0gMi4wO1xuICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9IHRoaXMuc2lkZVNob3dCYW5uZXI7XG4gICAgdGhpcy5lbWl0VUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXdhcmRCeUZvbGQod2lubmVyOiBQbGF5ZXJTZWF0KTogdm9pZCB7XG4gICAgY29uc3Qgd29uUG90ID0gdGhpcy5wb3Q7XG4gICAgdGhpcy5wZW5kaW5nU2hvd2Rvd25XaW5uZXIgPSB3aW5uZXI7XG4gICAgdGhpcy5wZW5kaW5nU2hvd2Rvd25SZXN1bHQgPSB7XG4gICAgICB3aW5uZXJJbmRleDogd2lubmVyLmluZGV4LFxuICAgICAgd2lubmVyTmFtZTogd2lubmVyLm5hbWUsXG4gICAgICBwb3RXb246IHdvblBvdCxcbiAgICAgIHdpbm5pbmdIYW5kOiBudWxsLFxuICAgICAgd29uQnlGb2xkOiB0cnVlLFxuICAgICAgd29uQnlTdWl0VGllQnJlYWtlcjogZmFsc2UsXG4gICAgICB0aWVCcmVha2VyU3VpdDogbnVsbCxcbiAgICAgIHN1bW1hcnlUZXh0OiBgJHt3aW5uZXIubmFtZX0gd29uICR7d29uUG90LnRvTG9jYWxlU3RyaW5nKCl9IGNoaXBzIFx1MjAxNCBhbGwgb3Bwb25lbnRzIGZvbGRlZGAsXG4gICAgfTtcblxuICAgIC8vIEJyaWVmIGRlbGliZXJhdGUgYmVhdCBzbyB0aGUgcGxheWVyIGNsZWFybHkgc2VlcyB0aGUgZmluYWwgRk9MRCBiZWZvcmUgcG90IHN3ZWVwcyB0byB3aW5uZXJcbiAgICB0aGlzLnBoYXNlID0gJ3Nob3dkb3duJztcbiAgICB0aGlzLnNob3dkb3duU3RhZ2UgPSAncGF5b3V0JztcbiAgICB0aGlzLnBoYXNlVGltZXIgPSAwLjY4O1xuICAgIHRoaXMudHVyblRyYW5zaXRpb25UaW1lciA9IDA7XG4gICAgdGhpcy5wZW5kaW5nQUlEZWNpc2lvbiA9IG51bGw7XG4gICAgdGhpcy5lbWl0VUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclNob3dkb3duKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlU2VhdHMoKTtcbiAgICBpZiAoYWN0aXZlLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgLy8gRXZhbHVhdGUgYWxsIGFjdGl2ZSBoYW5kcyBhbmQgZGV0ZXJtaW5lIHdpbm5lciAoaW5jbHVkaW5nIHN1aXQgdGllLWJyZWFrZXIpXG4gICAgbGV0IGJlc3RTZWF0ID0gYWN0aXZlWzBdO1xuICAgIGxldCBiZXN0RXZhbDogSGFuZEV2YWx1YXRpb24gPSBldmFsdWF0ZUhhbmQoYmVzdFNlYXQuY2FyZHMpO1xuICAgIGxldCB3b25CeVN1aXRUaWVCcmVha2VyID0gZmFsc2U7XG4gICAgbGV0IHRpZUJyZWFrZXJTdWl0OiBTdWl0IHwgbnVsbCA9IG51bGw7XG5cbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IGFjdGl2ZS5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgY2FuZGlkYXRlID0gYWN0aXZlW2ldO1xuICAgICAgY29uc3QgY2FuZEV2YWwgPSBldmFsdWF0ZUhhbmQoY2FuZGlkYXRlLmNhcmRzKTtcbiAgICAgIGNvbnN0IGNtcCA9IGNvbXBhcmVIYW5kcyhjYW5kRXZhbCwgYmVzdEV2YWwpO1xuICAgICAgaWYgKGNtcC53aW5uZXIgPT09IDEpIHtcbiAgICAgICAgYmVzdFNlYXQgPSBjYW5kaWRhdGU7XG4gICAgICAgIGJlc3RFdmFsID0gY2FuZEV2YWw7XG4gICAgICAgIHdvbkJ5U3VpdFRpZUJyZWFrZXIgPSBjbXAuZGVjaWRlZEJ5U3VpdDtcbiAgICAgICAgdGllQnJlYWtlclN1aXQgPSBjbXAud2lubmluZ1N1aXQ7XG4gICAgICB9IGVsc2UgaWYgKGNtcC53aW5uZXIgPT09IC0xICYmIGNtcC5kZWNpZGVkQnlTdWl0KSB7XG4gICAgICAgIHdvbkJ5U3VpdFRpZUJyZWFrZXIgPSB0cnVlO1xuICAgICAgICB0aWVCcmVha2VyU3VpdCA9IGNtcC53aW5uaW5nU3VpdDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCB3b25Qb3QgPSB0aGlzLnBvdDtcbiAgICBjb25zdCB0aWVDbGF1c2UgPVxuICAgICAgd29uQnlTdWl0VGllQnJlYWtlciAmJiB0aWVCcmVha2VyU3VpdFxuICAgICAgICA/IGAgXHUyMDIyIFN1aXQgVGllLUJyZWFrZXIgKCR7U1VJVF9TWU1CT0xbdGllQnJlYWtlclN1aXRdfSAke1NVSVRfTEFCRUxbdGllQnJlYWtlclN1aXRdfSlgXG4gICAgICAgIDogJyc7XG5cbiAgICB0aGlzLnBlbmRpbmdTaG93ZG93bldpbm5lciA9IGJlc3RTZWF0O1xuICAgIHRoaXMucGVuZGluZ1Nob3dkb3duUmVzdWx0ID0ge1xuICAgICAgd2lubmVySW5kZXg6IGJlc3RTZWF0LmluZGV4LFxuICAgICAgd2lubmVyTmFtZTogYmVzdFNlYXQubmFtZSxcbiAgICAgIHBvdFdvbjogd29uUG90LFxuICAgICAgd2lubmluZ0hhbmQ6IGJlc3RFdmFsLFxuICAgICAgd29uQnlGb2xkOiBmYWxzZSxcbiAgICAgIHdvbkJ5U3VpdFRpZUJyZWFrZXIsXG4gICAgICB0aWVCcmVha2VyU3VpdCxcbiAgICAgIHN1bW1hcnlUZXh0OiBgJHtiZXN0U2VhdC5uYW1lfSB3b24gJHt3b25Qb3QudG9Mb2NhbGVTdHJpbmcoKX0gY2hpcHMgd2l0aCAke2Jlc3RFdmFsLmRldGFpbExhYmVsfSR7dGllQ2xhdXNlfWAsXG4gICAgfTtcblxuICAgIC8vIFN0YWdlIDE6IFdhaXQgYnJpZWZseSBmb3IgYW55IFNIT1cvYmV0IGNoaXBzIHRvIGFycml2ZSwgdGhlbiByZXZlYWwgZWFjaCB1bnJldmVhbGVkIGhhbmQgc2VxdWVudGlhbGx5XG4gICAgbGV0IHJldmVhbERlbGF5ID0gMC40NTtcbiAgICBsZXQgbWF4RmxpcEVuZCA9IDAuNTU7XG4gICAgZm9yIChjb25zdCBzIG9mIGFjdGl2ZSkge1xuICAgICAgcy5pc1NlZW4gPSB0cnVlO1xuICAgICAgY29uc3QgbmVlZHNGbGlwID0gcy5jYXJkRmxpcFswXSA8IDAuOTkgfHwgcy5jYXJkRmxpcFsxXSA8IDAuOTkgfHwgcy5jYXJkRmxpcFsyXSA8IDAuOTk7XG4gICAgICBpZiAobmVlZHNGbGlwKSB7XG4gICAgICAgIHMuY2FyZEZsaXBEZWxheSA9IFtyZXZlYWxEZWxheSwgcmV2ZWFsRGVsYXkgKyAwLjExLCByZXZlYWxEZWxheSArIDAuMjJdO1xuICAgICAgICBtYXhGbGlwRW5kID0gcmV2ZWFsRGVsYXkgKyAwLjIyICsgMC40ODtcbiAgICAgICAgcmV2ZWFsRGVsYXkgKz0gMC40NDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnBoYXNlID0gJ3Nob3dkb3duJztcbiAgICB0aGlzLnNob3dkb3duU3RhZ2UgPSAncmV2ZWFsaW5nJztcbiAgICB0aGlzLnBoYXNlVGltZXIgPSBtYXhGbGlwRW5kICsgMC42NTtcbiAgICB0aGlzLnR1cm5UcmFuc2l0aW9uVGltZXIgPSAwO1xuICAgIHRoaXMucGVuZGluZ0FJRGVjaXNpb24gPSBudWxsO1xuICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9ICdTaG93ZG93biBcdTIwMTQgUmV2ZWFsaW5nIGhhbmRzLi4uJztcbiAgICB0aGlzLmVtaXRVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5hbGl6ZVNob3dkb3duUGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHdpbm5lciA9IHRoaXMucGVuZGluZ1Nob3dkb3duV2lubmVyO1xuICAgIGNvbnN0IHJlc3VsdCA9IHRoaXMucGVuZGluZ1Nob3dkb3duUmVzdWx0O1xuICAgIGlmICghd2lubmVyIHx8ICFyZXN1bHQpIHtcbiAgICAgIHRoaXMucGhhc2UgPSAncm91bmRfb3Zlcic7XG4gICAgICB0aGlzLnNob3dkb3duU3RhZ2UgPSAnbm9uZSc7XG4gICAgICB0aGlzLmVtaXRVSSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHdvblBvdCA9IHJlc3VsdC5wb3RXb247XG4gICAgd2lubmVyLmNoaXBzICs9IHdvblBvdDtcbiAgICB0aGlzLnNldFNlYXRBY3Rpb24od2lubmVyLCBgV09OICR7d29uUG90fWAsIDQuMik7XG4gICAgdGhpcy5wb3RQdWxzZSA9IDAuOTtcbiAgICB0aGlzLnNwYXduQ2hpcEZsaWdodCh3aW5uZXIuaW5kZXgsICdmcm9tX3BvdCcsIHdvblBvdCk7XG4gICAgdGhpcy5yZW5kZXJlci5zcGF3bldpblNwYXJrbGVzKHdpbm5lci5pbmRleCk7XG5cbiAgICB0aGlzLnNob3dkb3duID0gcmVzdWx0O1xuICAgIHRoaXMucGVuZGluZ1Nob3dkb3duV2lubmVyID0gbnVsbDtcbiAgICB0aGlzLnBlbmRpbmdTaG93ZG93blJlc3VsdCA9IG51bGw7XG4gICAgdGhpcy5zaG93ZG93blN0YWdlID0gJ25vbmUnO1xuXG4gICAgdGhpcy5maW5pc2hSb3VuZFN0YXRzKHdpbm5lci5pbmRleCA9PT0gMCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KHdpbm5lci5pbmRleCA9PT0gMCA/ICd3aW5fY2hpbWUnIDogJ2xvc2VfdG9uZScpO1xuICAgIHRoaXMucGhhc2UgPSAncm91bmRfb3Zlcic7XG4gICAgdGhpcy5sYXN0RXZlbnRNZXNzYWdlID0gcmVzdWx0LnN1bW1hcnlUZXh0O1xuICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9IHJlc3VsdC5zdW1tYXJ5VGV4dDtcbiAgICB0aGlzLmVtaXRVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hSb3VuZFN0YXRzKHBsYXllcldvbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc3RhdHMuaGFuZHNQbGF5ZWQgKz0gMTtcbiAgICBpZiAocGxheWVyV29uKSB0aGlzLnN0YXRzLmhhbmRzV29uICs9IDE7XG4gICAgaWYgKHRoaXMuc2VhdHNbMF0uY2hpcHMgPiB0aGlzLnN0YXRzLmJlc3RCYW5rcm9sbCkge1xuICAgICAgdGhpcy5zdGF0cy5iZXN0QmFua3JvbGwgPSB0aGlzLnNlYXRzWzBdLmNoaXBzO1xuICAgIH1cbiAgICBzYXZlU3RhdHModGhpcy5zdGF0cyk7XG4gIH1cblxuICBwcml2YXRlIHNjaGVkdWxlTmV4dFR1cm4oZGVsYXlTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnR1cm5UcmFuc2l0aW9uVGltZXIgPSBkZWxheVNlY29uZHM7XG4gICAgdGhpcy5wZW5kaW5nQUlEZWNpc2lvbiA9IG51bGw7XG4gICAgdGhpcy5lbWl0VUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVR1cm4oKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuZmluZE5leHRBY3RpdmVTZWF0KHRoaXMuYWN0aXZlU2VhdCk7XG4gICAgaWYgKG5leHQgPCAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJTaG93ZG93bigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmFjdGl2ZVNlYXQgPSBuZXh0O1xuICAgIHRoaXMucGVuZGluZ0FJRGVjaXNpb24gPSBudWxsO1xuICAgIGNvbnN0IHNlYXQgPSB0aGlzLnNlYXRzW25leHRdO1xuICAgIGlmIChzZWF0LmlzSHVtYW4pIHtcbiAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9ICdZb3VyIHR1cm4nO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd0dXJuX2NoaW1lJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9IGAke3NlYXQubmFtZX0ncyB0dXJuYDtcbiAgICAgIHRoaXMuYWlUdXJuRHVyYXRpb24gPSAxLjE1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDI7XG4gICAgICB0aGlzLmFpVGltZXIgPSB0aGlzLmFpVHVybkR1cmF0aW9uO1xuICAgIH1cbiAgICB0aGlzLmVtaXRVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTmV4dEFjdGl2ZVNlYXQoZnJvbUluZGV4OiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IG4gPSB0aGlzLnNlYXRzLmxlbmd0aDtcbiAgICBmb3IgKGxldCBzdGVwID0gMTsgc3RlcCA8PSBuOyBzdGVwKyspIHtcbiAgICAgIGNvbnN0IGlkeCA9IChmcm9tSW5kZXggKyBzdGVwKSAlIG47XG4gICAgICBjb25zdCBzID0gdGhpcy5zZWF0c1tpZHhdO1xuICAgICAgaWYgKCFzLmlzRm9sZGVkICYmICFzLmlzT3V0ICYmICFzLmlzQWxsSW4pIHtcbiAgICAgICAgcmV0dXJuIGlkeDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIC0xO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBY3RpdmVTZWF0cygpOiBQbGF5ZXJTZWF0W10ge1xuICAgIHJldHVybiB0aGlzLnNlYXRzLmZpbHRlcigocykgPT4gIXMuaXNGb2xkZWQgJiYgIXMuaXNPdXQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNoaXBGbGlnaHQoXG4gICAgc2VhdEluZGV4OiBudW1iZXIsXG4gICAgZGlyZWN0aW9uOiAndG9fcG90JyB8ICdmcm9tX3BvdCcsXG4gICAgYW1vdW50OiBudW1iZXIsXG4gICAgYmFzZURlbGF5ID0gMFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzZWF0UG9zID0gdGhpcy5yZW5kZXJlci5nZXRTZWF0Q2hpcE9yaWdpbihzZWF0SW5kZXgpO1xuICAgIGNvbnN0IHBvdFBvcyA9IHRoaXMucmVuZGVyZXIuZ2V0UG90UG9zaXRpb24oKTtcbiAgICBjb25zdCBmcm9tID0gZGlyZWN0aW9uID09PSAndG9fcG90JyA/IHNlYXRQb3MgOiBwb3RQb3M7XG4gICAgY29uc3QgdG8gPSBkaXJlY3Rpb24gPT09ICd0b19wb3QnID8gcG90UG9zIDogc2VhdFBvcztcblxuICAgIGNvbnN0IHByaW1hcnlEZW5vbSA9IGFtb3VudCA+PSA1MDAgPyAzIDogYW1vdW50ID49IDEwMCA/IDIgOiBhbW91bnQgPj0gMjUgPyAxIDogMDtcbiAgICBjb25zdCBjb3VudCA9IGRpcmVjdGlvbiA9PT0gJ2Zyb21fcG90JyA/IDEwIDogYW1vdW50ID49IDgwID8gNCA6IGFtb3VudCA+PSAyNSA/IDMgOiAyO1xuICAgIGNvbnN0IHN0YWdnZXIgPSBkaXJlY3Rpb24gPT09ICdmcm9tX3BvdCcgPyAwLjA1NSA6IDAuMDc1O1xuICAgIGNvbnN0IGJhc2VEdXIgPSBkaXJlY3Rpb24gPT09ICdmcm9tX3BvdCcgPyAwLjcyIDogMC41NjtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc3ByZWFkRnJhYyA9IGNvdW50ID4gMSA/IGkgLyAoY291bnQgLSAxKSAtIDAuNSA6IDA7XG4gICAgICBjb25zdCBkZW5vbUluZGV4ID1cbiAgICAgICAgZGlyZWN0aW9uID09PSAnZnJvbV9wb3QnXG4gICAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigzLCBwcmltYXJ5RGVub20gLSAoaSAlIDIpKSlcbiAgICAgICAgICA6IHByaW1hcnlEZW5vbTtcbiAgICAgIHRoaXMuZmx5aW5nQ2hpcHMucHVzaCh7XG4gICAgICAgIGlkOiB0aGlzLm5leHRDaGlwSWQrKyxcbiAgICAgICAgZnJvbVg6IGZyb20ueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICBmcm9tWTogZnJvbS55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTIsXG4gICAgICAgIHRvWDogdG8ueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIwLFxuICAgICAgICB0b1k6IHRvLnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMixcbiAgICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICAgIGR1cmF0aW9uOiBiYXNlRHVyICsgTWF0aC5yYW5kb20oKSAqIDAuMSxcbiAgICAgICAgZGVub21JbmRleCxcbiAgICAgICAgZGVsYXk6IGJhc2VEZWxheSArIGkgKiBzdGFnZ2VyLFxuICAgICAgICBhcmNIZWlnaHQ6IChkaXJlY3Rpb24gPT09ICdmcm9tX3BvdCcgPyA0NiA6IDM2KSArIE1hdGgucmFuZG9tKCkgKiAxNCxcbiAgICAgICAgY3VydmVPZmZzZXQ6IHNwcmVhZEZyYWMgKiAoZGlyZWN0aW9uID09PSAnZnJvbV9wb3QnID8gNTIgOiAyOCksXG4gICAgICAgIHRvUG90OiBkaXJlY3Rpb24gPT09ICd0b19wb3QnLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgcHVibGljIHRpY2soZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgZHQpKTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gY2xhbXBlZER0O1xuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlc1xuICAgIHRoaXMucmVuZGVyZXIudXBkYXRlUGFydGljbGVzKGNsYW1wZWREdCk7XG5cbiAgICAvLyBTbW9vdGhseSBpbnRlcnBvbGF0ZSBwb3QgZGlzcGxheSB2YWx1ZSBhbmQgZGVjYXkgcG90IGxhbmRpbmcgcHVsc2VcbiAgICBjb25zdCBwb3REaWZmID0gdGhpcy5wb3QgLSB0aGlzLmRpc3BsYXlQb3Q7XG4gICAgaWYgKE1hdGguYWJzKHBvdERpZmYpIDwgMC41KSB7XG4gICAgICB0aGlzLmRpc3BsYXlQb3QgPSB0aGlzLnBvdDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kaXNwbGF5UG90ICs9IHBvdERpZmYgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA4LjUpO1xuICAgIH1cbiAgICBpZiAodGhpcy5wb3RQdWxzZSA+IDApIHtcbiAgICAgIHRoaXMucG90UHVsc2UgPSBNYXRoLm1heCgwLCB0aGlzLnBvdFB1bHNlIC0gY2xhbXBlZER0ICogMy4yKTtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGhseSBmYWRlIFRBUCBUTyBQRUVLIHByb21wdCBpbi9vdXRcbiAgICBjb25zdCBodW1hbiA9IHRoaXMuc2VhdHNbMF07XG4gICAgY29uc3Qgd2FudFBlZWtQcm9tcHQgPVxuICAgICAgaHVtYW4gJiZcbiAgICAgICFodW1hbi5pc1NlZW4gJiZcbiAgICAgICFodW1hbi5pc0ZvbGRlZCAmJlxuICAgICAgIWh1bWFuLmlzT3V0ICYmXG4gICAgICB0aGlzLnBoYXNlID09PSAnYmV0dGluZycgJiZcbiAgICAgIHRoaXMuZGVhbGluZ0NhcmRzLmxlbmd0aCA9PT0gMDtcbiAgICBjb25zdCBwZWVrVGFyZ2V0ID0gd2FudFBlZWtQcm9tcHQgPyAxIDogMDtcbiAgICB0aGlzLnBlZWtQcm9tcHRBbHBoYSArPSAocGVla1RhcmdldCAtIHRoaXMucGVla1Byb21wdEFscGhhKSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDcuNSk7XG4gICAgaWYgKE1hdGguYWJzKHRoaXMucGVla1Byb21wdEFscGhhIC0gcGVla1RhcmdldCkgPCAwLjAxKSB7XG4gICAgICB0aGlzLnBlZWtQcm9tcHRBbHBoYSA9IHBlZWtUYXJnZXQ7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHNlYXQgYWN0aW9uIGNhbGxvdXRzLCBzbW9vdGggaGlnaGxpZ2h0cywgZm9sZCBkaW1taW5nLCByb2xsaW5nIGNoaXBzLCAmIDNEIGNhcmQgZmxpcHNcbiAgICBmb3IgKGNvbnN0IHNlYXQgb2YgdGhpcy5zZWF0cykge1xuICAgICAgaWYgKHNlYXQubGFzdEFjdGlvblRpbWVyID4gMCkge1xuICAgICAgICBzZWF0Lmxhc3RBY3Rpb25UaW1lciA9IE1hdGgubWF4KDAsIHNlYXQubGFzdEFjdGlvblRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICAgICAgc2VhdC5sYXN0QWN0aW9uQWdlICs9IGNsYW1wZWREdDtcbiAgICAgIH1cblxuICAgICAgLy8gU21vb3RoIHR1cm4gaGlnaGxpZ2h0IGZhZGUgKDAuLjEpXG4gICAgICBjb25zdCBpc1R1cm5BY3RpdmUgPVxuICAgICAgICB0aGlzLnBoYXNlID09PSAnYmV0dGluZycgJiZcbiAgICAgICAgdGhpcy50dXJuVHJhbnNpdGlvblRpbWVyIDw9IDAgJiZcbiAgICAgICAgdGhpcy5hY3RpdmVTZWF0ID09PSBzZWF0LmluZGV4ICYmXG4gICAgICAgICFzZWF0LmlzRm9sZGVkICYmXG4gICAgICAgICFzZWF0LmlzT3V0O1xuICAgICAgY29uc3QgZ2xvd1RhcmdldCA9IGlzVHVybkFjdGl2ZSA/IDEgOiAwO1xuICAgICAgY29uc3QgZ2xvd1JhdGUgPSBpc1R1cm5BY3RpdmUgPyA0LjIgOiAzLjY7XG4gICAgICBpZiAoc2VhdC50dXJuR2xvdyA8IGdsb3dUYXJnZXQpIHtcbiAgICAgICAgc2VhdC50dXJuR2xvdyA9IE1hdGgubWluKGdsb3dUYXJnZXQsIHNlYXQudHVybkdsb3cgKyBjbGFtcGVkRHQgKiBnbG93UmF0ZSk7XG4gICAgICB9IGVsc2UgaWYgKHNlYXQudHVybkdsb3cgPiBnbG93VGFyZ2V0KSB7XG4gICAgICAgIHNlYXQudHVybkdsb3cgPSBNYXRoLm1heChnbG93VGFyZ2V0LCBzZWF0LnR1cm5HbG93IC0gY2xhbXBlZER0ICogZ2xvd1JhdGUpO1xuICAgICAgfVxuXG4gICAgICAvLyBTbW9vdGggZm9sZCBkaW1taW5nICgwLi4xKVxuICAgICAgY29uc3QgZm9sZFRhcmdldCA9IHNlYXQuaXNGb2xkZWQgfHwgc2VhdC5pc091dCA/IDEgOiAwO1xuICAgICAgaWYgKHNlYXQuZm9sZEZhZGUgPCBmb2xkVGFyZ2V0KSB7XG4gICAgICAgIHNlYXQuZm9sZEZhZGUgPSBNYXRoLm1pbihmb2xkVGFyZ2V0LCBzZWF0LmZvbGRGYWRlICsgY2xhbXBlZER0ICogMy40KTtcbiAgICAgIH0gZWxzZSBpZiAoc2VhdC5mb2xkRmFkZSA+IGZvbGRUYXJnZXQpIHtcbiAgICAgICAgc2VhdC5mb2xkRmFkZSA9IE1hdGgubWF4KGZvbGRUYXJnZXQsIHNlYXQuZm9sZEZhZGUgLSBjbGFtcGVkRHQgKiA0LjUpO1xuICAgICAgfVxuXG4gICAgICAvLyBTbW9vdGggcm9sbGluZyBjaGlwIGRpc3BsYXlcbiAgICAgIGNvbnN0IGNoaXBEaWZmID0gc2VhdC5jaGlwcyAtIHNlYXQuZGlzcGxheUNoaXBzO1xuICAgICAgaWYgKE1hdGguYWJzKGNoaXBEaWZmKSA8IDAuNSkge1xuICAgICAgICBzZWF0LmRpc3BsYXlDaGlwcyA9IHNlYXQuY2hpcHM7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWF0LmRpc3BsYXlDaGlwcyArPSBjaGlwRGlmZiAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDguMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENhcmQgbGFuZGluZyBzZXR0bGUgZGVjYXlcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgMzsgYysrKSB7XG4gICAgICAgIGlmIChzZWF0LmNhcmRMYW5kQW5pbVtjXSA+IDApIHtcbiAgICAgICAgICBzZWF0LmNhcmRMYW5kQW5pbVtjXSA9IE1hdGgubWF4KDAsIHNlYXQuY2FyZExhbmRBbmltW2NdIC0gY2xhbXBlZER0ICogNC4yKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBTdGFnZ2VyZWQgM0QgY2FyZCBmbGlwIGFuaW1hdGlvbnNcbiAgICAgIGNvbnN0IGlzUmV2ZWFsZWRTaG93ZG93biA9XG4gICAgICAgICh0aGlzLnBoYXNlID09PSAnc2hvd2Rvd24nICYmIHRoaXMuc2hvd2Rvd25TdGFnZSA9PT0gJ3JldmVhbGluZycpIHx8XG4gICAgICAgICh0aGlzLnBoYXNlID09PSAncm91bmRfb3ZlcicgJiYgIXRoaXMuc2hvd2Rvd24/LndvbkJ5Rm9sZCk7XG4gICAgICBjb25zdCBzaG91bGRTaG93RmFjZSA9XG4gICAgICAgIChzZWF0LmlzSHVtYW4gJiYgc2VhdC5pc1NlZW4pIHx8XG4gICAgICAgIChpc1JldmVhbGVkU2hvd2Rvd24gJiYgIXNlYXQuaXNGb2xkZWQgJiYgIXNlYXQuaXNPdXQpO1xuXG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IDM7IGMrKykge1xuICAgICAgICBjb25zdCB0YXJnZXQgPSBzaG91bGRTaG93RmFjZSA/IDEgOiAwO1xuICAgICAgICBpZiAodGFyZ2V0ID09PSAxICYmIHNlYXQuY2FyZEZsaXBEZWxheVtjXSA+IDApIHtcbiAgICAgICAgICBjb25zdCBwcmV2RGVsYXkgPSBzZWF0LmNhcmRGbGlwRGVsYXlbY107XG4gICAgICAgICAgc2VhdC5jYXJkRmxpcERlbGF5W2NdID0gTWF0aC5tYXgoMCwgc2VhdC5jYXJkRmxpcERlbGF5W2NdIC0gY2xhbXBlZER0KTtcbiAgICAgICAgICBpZiAocHJldkRlbGF5ID4gMCAmJiBzZWF0LmNhcmRGbGlwRGVsYXlbY10gPT09IDAgJiYgYyA9PT0gMCkge1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjYXJkX2ZsaXAnKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgICAgLy8gfjAuNDZzIHBlciBjYXJkIGZvciBhIGRlbGliZXJhdGUsIHJlYWRhYmxlIDNEIGZsaXBcbiAgICAgICAgY29uc3Qgc3BlZWQgPSAyLjE4O1xuICAgICAgICBpZiAoc2VhdC5jYXJkRmxpcFtjXSA8IHRhcmdldCkge1xuICAgICAgICAgIHNlYXQuY2FyZEZsaXBbY10gPSBNYXRoLm1pbih0YXJnZXQsIHNlYXQuY2FyZEZsaXBbY10gKyBjbGFtcGVkRHQgKiBzcGVlZCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2VhdC5jYXJkRmxpcFtjXSA+IHRhcmdldCkge1xuICAgICAgICAgIHNlYXQuY2FyZEZsaXBbY10gPSBNYXRoLm1heCh0YXJnZXQsIHNlYXQuY2FyZEZsaXBbY10gLSBjbGFtcGVkRHQgKiBzcGVlZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZGVhbGluZyBjYXJkIGFuaW1hdGlvbnNcbiAgICBsZXQgYW55RGVhbGluZyA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgYW5pbSBvZiB0aGlzLmRlYWxpbmdDYXJkcykge1xuICAgICAgaWYgKGFuaW0uZGVsYXkgPiAwKSB7XG4gICAgICAgIGNvbnN0IHByZXYgPSBhbmltLmRlbGF5O1xuICAgICAgICBhbmltLmRlbGF5ID0gTWF0aC5tYXgoMCwgYW5pbS5kZWxheSAtIGNsYW1wZWREdCk7XG4gICAgICAgIGlmIChwcmV2ID4gMCAmJiBhbmltLmRlbGF5ID09PSAwKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjYXJkX2RlYWwnKTtcbiAgICAgICAgfVxuICAgICAgICBhbnlEZWFsaW5nID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAoYW5pbS5wcm9ncmVzcyA8IDEpIHtcbiAgICAgICAgY29uc3QgcHJldlByb2cgPSBhbmltLnByb2dyZXNzO1xuICAgICAgICBhbmltLnByb2dyZXNzID0gTWF0aC5taW4oMSwgYW5pbS5wcm9ncmVzcyArIGNsYW1wZWREdCAvIGFuaW0uZHVyYXRpb24pO1xuICAgICAgICBpZiAocHJldlByb2cgPCAxICYmIGFuaW0ucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICAgIGNvbnN0IHNlYXQgPSB0aGlzLnNlYXRzW2FuaW0uc2VhdEluZGV4XTtcbiAgICAgICAgICBpZiAoc2VhdCkge1xuICAgICAgICAgICAgc2VhdC5jYXJkTGFuZEFuaW1bYW5pbS5jYXJkSW5kZXhdID0gMTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYW55RGVhbGluZyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCFhbnlEZWFsaW5nICYmIHRoaXMuZGVhbGluZ0NhcmRzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuZGVhbGluZ0NhcmRzID0gW107XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZseWluZyBjaGlwc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmZseWluZ0NoaXBzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5mbHlpbmdDaGlwc1tpXTtcbiAgICAgIGlmIChjLmRlbGF5ID4gMCkge1xuICAgICAgICBjLmRlbGF5ID0gTWF0aC5tYXgoMCwgYy5kZWxheSAtIGNsYW1wZWREdCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjLnByb2dyZXNzICs9IGNsYW1wZWREdCAvIGMuZHVyYXRpb247XG4gICAgICAgIGlmIChjLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICBpZiAoYy50b1BvdCkge1xuICAgICAgICAgICAgdGhpcy5wb3RQdWxzZSA9IE1hdGgubWF4KHRoaXMucG90UHVsc2UsIDAuNzIpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmZseWluZ0NoaXBzLnNwbGljZShpLCAxKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNpZGUgc2hvdyBiYW5uZXIgdGltZXJcbiAgICBpZiAodGhpcy5zaWRlU2hvd1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5zaWRlU2hvd1RpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaWRlU2hvd1RpbWVyIC0gY2xhbXBlZER0KTtcbiAgICAgIGlmICh0aGlzLnNpZGVTaG93VGltZXIgPT09IDApIHtcbiAgICAgICAgdGhpcy5zaWRlU2hvd0Jhbm5lciA9IG51bGw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUGhhc2Ugc3RhdGUgbWFjaGluZSB0aW1lcnNcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2RlYWxpbmcnKSB7XG4gICAgICB0aGlzLnBoYXNlVGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMucGhhc2VUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnYmV0dGluZyc7XG4gICAgICAgIGNvbnN0IHNlYXQgPSB0aGlzLnNlYXRzW3RoaXMuYWN0aXZlU2VhdF07XG4gICAgICAgIGlmIChzZWF0LmlzSHVtYW4pIHtcbiAgICAgICAgICB0aGlzLnN0YXR1c01lc3NhZ2UgPSAnWW91ciB0dXJuJztcbiAgICAgICAgICB0aGlzLmxhc3RFdmVudE1lc3NhZ2UgPSAnQ2FyZHMgZGVhbHQgXHUyMDIyIFBsYXkgQmxpbmQgKFx1MDBCRFx1MDBENykgb3IgUGVlayc7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd0dXJuX2NoaW1lJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gYCR7c2VhdC5uYW1lfSdzIHR1cm5gO1xuICAgICAgICAgIHRoaXMubGFzdEV2ZW50TWVzc2FnZSA9IGBDYXJkcyBkZWFsdCBcdTIwMjIgJHtzZWF0Lm5hbWV9IG9wZW5zYDtcbiAgICAgICAgICB0aGlzLmFpVHVybkR1cmF0aW9uID0gMS4xNTtcbiAgICAgICAgICB0aGlzLmFpVGltZXIgPSB0aGlzLmFpVHVybkR1cmF0aW9uO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZW1pdFVJKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnc2lkZXNob3cnKSB7XG4gICAgICB0aGlzLnBoYXNlVGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMucGhhc2VUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnYmV0dGluZyc7XG4gICAgICAgIHRoaXMuYWR2YW5jZVR1cm4oKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdzaG93ZG93bicpIHtcbiAgICAgIHRoaXMucGhhc2VUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5waGFzZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5maW5hbGl6ZVNob3dkb3duUGF5b3V0KCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnYmV0dGluZycpIHtcbiAgICAgIGlmICh0aGlzLnR1cm5UcmFuc2l0aW9uVGltZXIgPiAwKSB7XG4gICAgICAgIHRoaXMudHVyblRyYW5zaXRpb25UaW1lciA9IE1hdGgubWF4KDAsIHRoaXMudHVyblRyYW5zaXRpb25UaW1lciAtIGNsYW1wZWREdCk7XG4gICAgICAgIGlmICh0aGlzLnR1cm5UcmFuc2l0aW9uVGltZXIgPT09IDApIHtcbiAgICAgICAgICB0aGlzLmFkdmFuY2VUdXJuKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHNlYXQgPSB0aGlzLnNlYXRzW3RoaXMuYWN0aXZlU2VhdF07XG4gICAgICAgIGlmIChzZWF0ICYmICFzZWF0LmlzSHVtYW4pIHtcbiAgICAgICAgICB0aGlzLmFpVGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgICAgIGlmICh0aGlzLmFpVGltZXIgPD0gMCkge1xuICAgICAgICAgICAgdGhpcy5ydW5BSVR1cm4oc2VhdCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBydW5BSVR1cm4oc2VhdDogUGxheWVyU2VhdCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlU2VhdHMoKTtcblxuICAgIC8vIElmIEFJIGFscmVhZHkgcGVla2VkIG9uIHRoZSBmaXJzdCBiZWF0LCBleGVjdXRlIGl0cyBzdG9yZWQgZGVjaXNpb24gbm93XG4gICAgY29uc3QgZGVjaXNpb24gPVxuICAgICAgdGhpcy5wZW5kaW5nQUlEZWNpc2lvbiA/P1xuICAgICAgZGVjaWRlQUlBY3Rpb24oc2VhdCwge1xuICAgICAgICBjdXJyZW50U3Rha2U6IHRoaXMuY3VycmVudFN0YWtlLFxuICAgICAgICBtYXhTdGFrZTogTUFYX1NUQUtFLFxuICAgICAgICBwb3Q6IHRoaXMucG90LFxuICAgICAgICBhY3RpdmVQbGF5ZXJzQ291bnQ6IGFjdGl2ZS5sZW5ndGgsXG4gICAgICAgIGNhblNpZGVTaG93OiB0aGlzLmNhblNlYXRSZXF1ZXN0U2lkZVNob3coc2VhdC5pbmRleCksXG4gICAgICAgIGJldHRpbmdSb3VuZDogTWF0aC5mbG9vcih0aGlzLmJldHRpbmdUdXJuc0luUm91bmQgLyBNYXRoLm1heCgxLCBhY3RpdmUubGVuZ3RoKSkgKyAxLFxuICAgICAgfSk7XG5cbiAgICBpZiAoZGVjaXNpb24ucGVla0ZpcnN0ICYmICFzZWF0LmlzU2Vlbikge1xuICAgICAgc2VhdC5pc1NlZW4gPSB0cnVlO1xuICAgICAgdGhpcy5zZXRTZWF0QWN0aW9uKHNlYXQsICdQRUVLRUQnLCAxLjcpO1xuICAgICAgdGhpcy5sYXN0RXZlbnRNZXNzYWdlID0gYCR7c2VhdC5uYW1lfSBwZWVrZWQgYXQgdGhlaXIgY2FyZHNgO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjYXJkX3BlZWsnKTtcbiAgICAgIHRoaXMucGVuZGluZ0FJRGVjaXNpb24gPSB7IC4uLmRlY2lzaW9uLCBwZWVrRmlyc3Q6IGZhbHNlIH07XG4gICAgICB0aGlzLmFpVHVybkR1cmF0aW9uID0gMC44NTtcbiAgICAgIHRoaXMuYWlUaW1lciA9IHRoaXMuYWlUdXJuRHVyYXRpb247XG4gICAgICB0aGlzLmVtaXRVSSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucGVuZGluZ0FJRGVjaXNpb24gPSBudWxsO1xuXG4gICAgc3dpdGNoIChkZWNpc2lvbi5hY3Rpb24pIHtcbiAgICAgIGNhc2UgJ2ZvbGQnOlxuICAgICAgICB0aGlzLmV4ZWN1dGVGb2xkQWN0aW9uKHNlYXQuaW5kZXgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3JhaXNlJzpcbiAgICAgICAgdGhpcy5leGVjdXRlQmV0QWN0aW9uKHNlYXQuaW5kZXgsIHRydWUpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3Nob3cnOlxuICAgICAgICBpZiAoYWN0aXZlLmxlbmd0aCA9PT0gMikge1xuICAgICAgICAgIHRoaXMuZXhlY3V0ZVNob3dBY3Rpb24oc2VhdC5pbmRleCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5leGVjdXRlQmV0QWN0aW9uKHNlYXQuaW5kZXgsIGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3NpZGVzaG93JzpcbiAgICAgICAgaWYgKHRoaXMuY2FuU2VhdFJlcXVlc3RTaWRlU2hvdyhzZWF0LmluZGV4KSkge1xuICAgICAgICAgIHRoaXMuZXhlY3V0ZVNpZGVTaG93QWN0aW9uKHNlYXQuaW5kZXgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuZXhlY3V0ZUJldEFjdGlvbihzZWF0LmluZGV4LCBmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdjYWxsJzpcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHRoaXMuZXhlY3V0ZUJldEFjdGlvbihzZWF0LmluZGV4LCBmYWxzZSk7XG4gICAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlU2VhdE9iaiA9IHRoaXMuc2VhdHNbdGhpcy5hY3RpdmVTZWF0XTtcbiAgICBjb25zdCB0dXJuVHJhbnNpdGlvbmluZyA9IHRoaXMudHVyblRyYW5zaXRpb25UaW1lciA+IDA7XG4gICAgY29uc3QgdHVyblByb2dyZXNzID1cbiAgICAgIHRoaXMucGhhc2UgPT09ICdiZXR0aW5nJyAmJiAhdHVyblRyYW5zaXRpb25pbmcgJiYgYWN0aXZlU2VhdE9iaiAmJiAhYWN0aXZlU2VhdE9iai5pc0h1bWFuXG4gICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgMSAtIHRoaXMuYWlUaW1lciAvIE1hdGgubWF4KDAuMSwgdGhpcy5haVR1cm5EdXJhdGlvbikpKVxuICAgICAgICA6IC0xO1xuXG4gICAgY29uc3Qgc3RhdGU6IFJlbmRlclN0YXRlID0ge1xuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBzZWF0czogdGhpcy5zZWF0cyxcbiAgICAgIHBvdDogdGhpcy5wb3QsXG4gICAgICBkaXNwbGF5UG90OiB0aGlzLmRpc3BsYXlQb3QsXG4gICAgICBwb3RQdWxzZTogdGhpcy5wb3RQdWxzZSxcbiAgICAgIGN1cnJlbnRTdGFrZTogdGhpcy5jdXJyZW50U3Rha2UsXG4gICAgICBhY3RpdmVTZWF0OiB0aGlzLmFjdGl2ZVNlYXQsXG4gICAgICBkZWFsZXJTZWF0OiB0aGlzLmRlYWxlclNlYXQsXG4gICAgICByb3VuZDogdGhpcy5yb3VuZCxcbiAgICAgIGZseWluZ0NoaXBzOiB0aGlzLmZseWluZ0NoaXBzLFxuICAgICAgZGVhbGluZ0NhcmRzOiB0aGlzLmRlYWxpbmdDYXJkcyxcbiAgICAgIHNob3dkb3duOiB0aGlzLnNob3dkb3duLFxuICAgICAgc2lkZVNob3dCYW5uZXI6IHRoaXMuc2lkZVNob3dCYW5uZXIsXG4gICAgICBsYXN0RXZlbnRNZXNzYWdlOiB0aGlzLmxhc3RFdmVudE1lc3NhZ2UsXG4gICAgICBlbGFwc2VkOiB0aGlzLmVsYXBzZWQsXG4gICAgICBpc1RvdWNoRGV2aWNlOiB0aGlzLmlzVG91Y2hEZXZpY2UsXG4gICAgICB0dXJuUHJvZ3Jlc3MsXG4gICAgICB0dXJuVHJhbnNpdGlvbmluZyxcbiAgICAgIHBlZWtQcm9tcHRBbHBoYTogdGhpcy5wZWVrUHJvbXB0QWxwaGEsXG4gICAgfTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcihzdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0VUlTdGF0ZSgpOiBVSVN0YXRlVmlldyB7XG4gICAgY29uc3QgaHVtYW4gPSB0aGlzLnNlYXRzWzBdO1xuICAgIGNvbnN0IGFjdGl2ZVNlYXRPYmogPSB0aGlzLnNlYXRzW3RoaXMuYWN0aXZlU2VhdF07XG4gICAgY29uc3QgaXNQbGF5ZXJUdXJuID1cbiAgICAgIHRoaXMucGhhc2UgPT09ICdiZXR0aW5nJyAmJlxuICAgICAgdGhpcy50dXJuVHJhbnNpdGlvblRpbWVyIDw9IDAgJiZcbiAgICAgIHRoaXMuYWN0aXZlU2VhdCA9PT0gMCAmJlxuICAgICAgIWh1bWFuLmlzRm9sZGVkICYmXG4gICAgICAhaHVtYW4uaXNPdXQ7XG4gICAgY29uc3QgYWN0aXZlQ291bnQgPSB0aGlzLmdldEFjdGl2ZVNlYXRzKCkubGVuZ3RoO1xuICAgIGNvbnN0IGJldENvc3QgPSB0aGlzLmdldENhbGxDb3N0KGh1bWFuKTtcbiAgICBjb25zdCByYWlzZUNvc3QgPSB0aGlzLmdldFJhaXNlQ29zdChodW1hbik7XG4gICAgY29uc3QgaGFuZEV2YWwgPVxuICAgICAgaHVtYW4uY2FyZHMubGVuZ3RoID09PSAzICYmIChodW1hbi5pc1NlZW4gfHwgdGhpcy5waGFzZSA9PT0gJ3JvdW5kX292ZXInKVxuICAgICAgICA/IGV2YWx1YXRlSGFuZChodW1hbi5jYXJkcylcbiAgICAgICAgOiBudWxsO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgcm91bmQ6IHRoaXMucm91bmQsXG4gICAgICBwb3Q6IHRoaXMucG90LFxuICAgICAgY3VycmVudFN0YWtlOiB0aGlzLmN1cnJlbnRTdGFrZSxcbiAgICAgIHBsYXllckNoaXBzOiBodW1hbi5jaGlwcyxcbiAgICAgIHBsYXllcklzU2VlbjogaHVtYW4uaXNTZWVuLFxuICAgICAgcGxheWVySXNGb2xkZWQ6IGh1bWFuLmlzRm9sZGVkLFxuICAgICAgcGxheWVySGFuZExhYmVsOiBoYW5kRXZhbCA/IGhhbmRFdmFsLmRldGFpbExhYmVsIDogaHVtYW4uaXNTZWVuID8gJycgOiAnQmxpbmQgKFx1MDBCRFx1MDBENyknLFxuICAgICAgaXNQbGF5ZXJUdXJuLFxuICAgICAgYWN0aXZlU2VhdE5hbWU6IGFjdGl2ZVNlYXRPYmo/Lm5hbWUgPz8gJ1lvdScsXG4gICAgICBsYXN0RXZlbnRNZXNzYWdlOiB0aGlzLmxhc3RFdmVudE1lc3NhZ2UsXG4gICAgICBjYW5QZWVrOiB0aGlzLnBoYXNlID09PSAnYmV0dGluZycgJiYgIWh1bWFuLmlzU2VlbiAmJiAhaHVtYW4uaXNGb2xkZWQgJiYgIWh1bWFuLmlzT3V0LFxuICAgICAgY2FuQmV0OiBpc1BsYXllclR1cm4gJiYgaHVtYW4uY2hpcHMgPiAwLFxuICAgICAgYmV0Q29zdCxcbiAgICAgIGJldExhYmVsOiBodW1hbi5pc1NlZW4gPyAnQmV0JyA6ICdCbGluZCcsXG4gICAgICBjYW5SYWlzZTogaXNQbGF5ZXJUdXJuICYmIHRoaXMuY2FuU2VhdFJhaXNlKGh1bWFuKSxcbiAgICAgIHJhaXNlQ29zdCxcbiAgICAgIGNhbkZvbGQ6IGlzUGxheWVyVHVybixcbiAgICAgIGNhblNob3c6IGlzUGxheWVyVHVybiAmJiBhY3RpdmVDb3VudCA9PT0gMixcbiAgICAgIHNob3dDb3N0OiBiZXRDb3N0LFxuICAgICAgY2FuU2lkZVNob3c6IGlzUGxheWVyVHVybiAmJiB0aGlzLmNhblNlYXRSZXF1ZXN0U2lkZVNob3coMCksXG4gICAgICBzaWRlU2hvd0Nvc3Q6IGJldENvc3QsXG4gICAgICBzaG93ZG93bjogdGhpcy5zaG93ZG93bixcbiAgICAgIHBsYXllckJ1c3RlZDogaHVtYW4uY2hpcHMgPCBBTlRFX0FNT1VOVCxcbiAgICAgIGFsbE9wcG9uZW50c0J1c3RlZDogdGhpcy5zZWF0cy5zbGljZSgxKS5ldmVyeSgocykgPT4gcy5jaGlwcyA8IEFOVEVfQU1PVU5UKSxcbiAgICAgIHN0YXR1c01lc3NhZ2U6IHRoaXMuc3RhdHVzTWVzc2FnZSxcbiAgICAgIHN0YXRzOiB7IC4uLnRoaXMuc3RhdHMgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTbmFwc2hvdCB7XG4gICAgY29uc3QgaHVtYW4gPSB0aGlzLnNlYXRzWzBdO1xuICAgIGNvbnN0IGhhbmROYW1lID1cbiAgICAgIGh1bWFuLmNhcmRzLmxlbmd0aCA9PT0gMyAmJiAoaHVtYW4uaXNTZWVuIHx8IHRoaXMucGhhc2UgPT09ICdyb3VuZF9vdmVyJylcbiAgICAgICAgPyBldmFsdWF0ZUhhbmQoaHVtYW4uY2FyZHMpLmNhdGVnb3J5TmFtZVxuICAgICAgICA6ICdCbGluZCc7XG4gICAgY29uc3Qgc2NyZWVuID1cbiAgICAgIHRoaXMucGhhc2UgPT09ICd0aXRsZSdcbiAgICAgICAgPyAndGl0bGUnXG4gICAgICAgIDogdGhpcy5waGFzZSA9PT0gJ21hdGNoX292ZXInXG4gICAgICAgICAgPyAnZ2FtZW92ZXInXG4gICAgICAgICAgOiAncGxheWluZyc7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbixcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgcm91bmQ6IHRoaXMucm91bmQsXG4gICAgICBwb3Q6IHRoaXMucG90LFxuICAgICAgY3VycmVudFN0YWtlOiB0aGlzLmN1cnJlbnRTdGFrZSxcbiAgICAgIHNjb3JlOiBodW1hbi5jaGlwcyxcbiAgICAgIGxpdmVzOiBodW1hbi5jaGlwcyA+PSBBTlRFX0FNT1VOVCA/IDEgOiAwLFxuICAgICAgYWN0aXZlU2VhdDogdGhpcy5hY3RpdmVTZWF0LFxuICAgICAgZGVhbGVyU2VhdDogdGhpcy5kZWFsZXJTZWF0LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGNoaXBzOiBodW1hbi5jaGlwcyxcbiAgICAgICAgaXNTZWVuOiBodW1hbi5pc1NlZW4sXG4gICAgICAgIGlzRm9sZGVkOiBodW1hbi5pc0ZvbGRlZCxcbiAgICAgICAgaGFuZE5hbWUsXG4gICAgICB9LFxuICAgICAgc2VhdHM6IHRoaXMuc2VhdHMubWFwKChzKSA9PiAoe1xuICAgICAgICBuYW1lOiBzLm5hbWUsXG4gICAgICAgIGNoaXBzOiBzLmNoaXBzLFxuICAgICAgICBpc1NlZW46IHMuaXNTZWVuLFxuICAgICAgICBpc0ZvbGRlZDogcy5pc0ZvbGRlZCxcbiAgICAgICAgaXNPdXQ6IHMuaXNPdXQsXG4gICAgICB9KSksXG4gICAgICBsYXN0V2lubmVyOiB0aGlzLnNob3dkb3duPy53aW5uZXJOYW1lID8/ICcnLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRVSSgpOiB2b2lkIHtcbiAgICB0aGlzLm9uVUlDaGFuZ2UodGhpcy5nZXRVSVN0YXRlKCkpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgZXZhbHVhdGVIYW5kLCByYW5rVG9MYWJlbCwgU1VJVF9TWU1CT0wgfSBmcm9tICcuL3J1bGVzJztcbmltcG9ydCB7XG4gIENhcmQsXG4gIERlYWxpbmdDYXJkQW5pbSxcbiAgRmx5aW5nQ2hpcCxcbiAgUGxheWVyU2VhdCxcbiAgUm91bmRQaGFzZSxcbiAgU2hvd2Rvd25SZXN1bHQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFRhYmxlQXNzZXRzIHtcbiAgZmVsdE1hdHRlOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbDtcbiAgY2FyZEJhY2s6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsO1xuICBjaGlwczogSFRNTEltYWdlRWxlbWVudCB8IG51bGw7XG4gIGF2YXRhcnM6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsO1xuICBhdmF0YXJFeHRyYTogSFRNTEltYWdlRWxlbWVudCB8IG51bGw7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2VhdEFuY2hvciB7XG4gIC8qKiBDZW50ZXIgWC9ZIG9mIHRoZSBlbnRpcmUgc2VsZi1jb250YWluZWQgcGxheWVyIHBvZCAqL1xuICBwb2RYOiBudW1iZXI7XG4gIHBvZFk6IG51bWJlcjtcbiAgcG9kVzogbnVtYmVyO1xuICBwb2RIOiBudW1iZXI7XG4gIC8qKiAnc2lkZS12ZXJ0aWNhbCcgc3RhY2tzIFBpYy9OYW1lL0NoaXBzIC0+IENhcmRzIC0+IFN0YXR1czsgJ3ZlcnRpY2FsJyBwdXRzIGluZm8gdG9wICYgY2FyZHMgYm90dG9tOyAnaG9yaXpvbnRhbCcgcHV0cyBpbmZvIGxlZnQgJiBjYXJkcyByaWdodCAqL1xuICBsYXlvdXQ6ICd2ZXJ0aWNhbCcgfCAnc2lkZS12ZXJ0aWNhbCcgfCAnaG9yaXpvbnRhbCc7XG4gIC8qKiBEaXZpZGVyIHNwbGl0IGNvb3JkaW5hdGUgKFkgb2Zmc2V0IGZyb20gcG9kIHRvcCBmb3IgdmVydGljYWwvc2lkZS12ZXJ0aWNhbCwgWCBvZmZzZXQgZnJvbSBwb2QgbGVmdCBmb3IgaG9yaXpvbnRhbCkgKi9cbiAgc3BsaXRQb3M6IG51bWJlcjtcbiAgLyoqIEJvdHRvbSBzdGF0dXMgc3RyaXAgaGVpZ2h0IGZvciAnc2lkZS12ZXJ0aWNhbCcgcG9kcyAqL1xuICBzdGF0dXNIPzogbnVtYmVyO1xuICAvKiogQ2VudGVyIG9mIHRoZSAzLWNhcmQgZmFuICovXG4gIGNhcmRzWDogbnVtYmVyO1xuICBjYXJkc1k6IG51bWJlcjtcbiAgY2FyZFc6IG51bWJlcjtcbiAgY2FyZEg6IG51bWJlcjtcbiAgY2FyZFNjYWxlOiBudW1iZXI7XG4gIGNhcmRTcGFjaW5nOiBudW1iZXI7XG4gIGF2YXRhclI6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBSZW5kZXJTdGF0ZSB7XG4gIHBoYXNlOiBSb3VuZFBoYXNlO1xuICBzZWF0czogUGxheWVyU2VhdFtdO1xuICBwb3Q6IG51bWJlcjtcbiAgZGlzcGxheVBvdDogbnVtYmVyO1xuICBwb3RQdWxzZTogbnVtYmVyO1xuICBjdXJyZW50U3Rha2U6IG51bWJlcjtcbiAgYWN0aXZlU2VhdDogbnVtYmVyO1xuICBkZWFsZXJTZWF0OiBudW1iZXI7XG4gIHJvdW5kOiBudW1iZXI7XG4gIGZseWluZ0NoaXBzOiBGbHlpbmdDaGlwW107XG4gIGRlYWxpbmdDYXJkczogRGVhbGluZ0NhcmRBbmltW107XG4gIHNob3dkb3duOiBTaG93ZG93blJlc3VsdCB8IG51bGw7XG4gIHNpZGVTaG93QmFubmVyOiBzdHJpbmcgfCBudWxsO1xuICBsYXN0RXZlbnRNZXNzYWdlOiBzdHJpbmc7XG4gIGVsYXBzZWQ6IG51bWJlcjtcbiAgaXNUb3VjaERldmljZTogYm9vbGVhbjtcbiAgLyoqIDAuLjEgcHJvZ3Jlc3Mgb2YgY3VycmVudCBBSSB0aGlua2luZyB0aW1lciAob3IgLTEgZm9yIGh1bWFuIHR1cm4gLyB0cmFuc2l0aW9uaW5nKSAqL1xuICB0dXJuUHJvZ3Jlc3M6IG51bWJlcjtcbiAgLyoqIFRydWUgd2hpbGUgd2FpdGluZyBmb3IgcG9zdC1hY3Rpb24gYmVhdCBiZWZvcmUgbmV4dCB0dXJuIGJlZ2lucyAqL1xuICB0dXJuVHJhbnNpdGlvbmluZzogYm9vbGVhbjtcbiAgLyoqIFNtb290aCAwLi4xIGZhZGUgZm9yIFRBUCBUTyBQRUVLIHByb21wdCAqL1xuICBwZWVrUHJvbXB0QWxwaGE6IG51bWJlcjtcbn1cblxuZnVuY3Rpb24gZWFzZU91dEN1YmljKHQ6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGMgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0KSk7XG4gIHJldHVybiAxIC0gTWF0aC5wb3coMSAtIGMsIDMpO1xufVxuXG5mdW5jdGlvbiBlYXNlSW5PdXRDdWJpYyh0OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBjID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdCkpO1xuICByZXR1cm4gYyA8IDAuNSA/IDQgKiBjICogYyAqIGMgOiAxIC0gTWF0aC5wb3coLTIgKiBjICsgMiwgMykgLyAyO1xufVxuXG5mdW5jdGlvbiBlYXNlT3V0QmFjayh0OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBjID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdCkpO1xuICBjb25zdCBjMSA9IDEuNzAxNTg7XG4gIGNvbnN0IGMzID0gYzEgKyAxO1xuICByZXR1cm4gMSArIGMzICogTWF0aC5wb3coYyAtIDEsIDMpICsgYzEgKiBNYXRoLnBvdyhjIC0gMSwgMik7XG59XG5cbmZ1bmN0aW9uIGVhc2VPdXRRdWFkKHQ6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGMgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0KSk7XG4gIHJldHVybiAxIC0gKDEgLSBjKSAqICgxIC0gYyk7XG59XG5cbmludGVyZmFjZSBTcGFya2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGh1ZTogbnVtYmVyO1xufVxuXG4vLyBFeGFjdCBvcGFxdWUgdHJpbSBvZiBhc3NldHMvc3ByaXRlcy9jYXJkX2JhY2sucG5nICgyNTZ4NTEyIHdpdGggdmVydGljYWwgcGFkZGluZylcbmNvbnN0IENBUkRfQkFDS19TUkMgPSB7IHg6IDQsIHk6IDgzLCB3OiAyNDgsIGg6IDM0NSB9O1xuXG4vLyBVbmlmaWVkIGNyaXNwIHR5cG9ncmFwaHkgc3RhY2tzIG1hdGNoaW5nIGluZGV4Lmh0bWwgQ1NTIGN1c3RvbSBwcm9wZXJ0aWVzXG5jb25zdCBVSV9GT05UID0gJ1wiQXZlbmlyIE5leHRcIiwgXCJTZWdvZSBVSVwiLCBcIlJvYm90b1wiLCBcIkhlbHZldGljYSBOZXVlXCIsIFwiTGliZXJhdGlvbiBTYW5zXCIsIHNhbnMtc2VyaWYnO1xuY29uc3QgRElTUExBWV9GT05UID0gJ1wiU3BlY3RyYWxcIiwgR2VvcmdpYSwgc2VyaWYnO1xuXG5leHBvcnQgY2xhc3MgVGFibGVSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBhc3NldHM6IFRhYmxlQXNzZXRzID0ge1xuICAgIGZlbHRNYXR0ZTogbnVsbCxcbiAgICBjYXJkQmFjazogbnVsbCxcbiAgICBjaGlwczogbnVsbCxcbiAgICBhdmF0YXJzOiBudWxsLFxuICAgIGF2YXRhckV4dHJhOiBudWxsLFxuICB9O1xuICBwcml2YXRlIGZlbHRQYXR0ZXJuOiBDYW52YXNQYXR0ZXJuIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgd2lkdGggPSAzOTA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gODQ0O1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgc2VhdEFuY2hvcnM6IFNlYXRBbmNob3JbXSA9IFtdO1xuICBwcml2YXRlIHBvdFBvcyA9IHsgeDogMTk1LCB5OiA0MjAgfTtcbiAgcHJpdmF0ZSBwb3RNYXhXID0gMTQ0O1xuICBwcml2YXRlIHBvdENhcHRpb25ZID0gNTEwO1xuICBwcml2YXRlIGRlY2tQb3MgPSB7IHg6IDE5NSwgeTogMzYwIH07XG4gIHByaXZhdGUgc2hvd0RlY2tTdHViID0gZmFsc2U7XG4gIHByaXZhdGUgaXNQb3J0cmFpdCA9IHRydWU7XG4gIHByaXZhdGUgaXNDb21wYWN0ID0gdHJ1ZTtcbiAgcHJpdmF0ZSBzcGFya2xlczogU3BhcmtsZVtdID0gW107XG4gIHByaXZhdGUgcGxheWVyQ2FyZFJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDAsIGg6IDAgfTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGxvYWRBc3NldHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgbG9hZEltZyA9IChzcmM6IHN0cmluZyk6IFByb21pc2U8SFRNTEltYWdlRWxlbWVudCB8IG51bGw+ID0+XG4gICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4ge1xuICAgICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgICAgaW1nLm9ubG9hZCA9ICgpID0+IHJlc29sdmUoaW1nKTtcbiAgICAgICAgaW1nLm9uZXJyb3IgPSAoKSA9PiByZXNvbHZlKG51bGwpO1xuICAgICAgICBpbWcuc3JjID0gc3JjO1xuICAgICAgfSk7XG5cbiAgICBjb25zdCBbZmVsdE1hdHRlLCBjYXJkQmFjaywgY2hpcHMsIGF2YXRhcnMsIGF2YXRhckV4dHJhXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICAgIGxvYWRJbWcoJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9mZWx0X21hdHRlLnBuZycpLFxuICAgICAgbG9hZEltZygnYXNzZXRzL3Nwcml0ZXMvY2FyZF9iYWNrLnBuZycpLFxuICAgICAgbG9hZEltZygnYXNzZXRzL3Nwcml0ZXMvY2hpcHNfNHgxLnBuZycpLFxuICAgICAgbG9hZEltZygnYXNzZXRzL3Nwcml0ZXMvYXZhdGFyc180eDEucG5nJyksXG4gICAgICBsb2FkSW1nKCdhc3NldHMvc3ByaXRlcy9hdmF0YXJfanVsaWFuLnBuZycpLFxuICAgIF0pO1xuICAgIHRoaXMuYXNzZXRzID0geyBmZWx0TWF0dGUsIGNhcmRCYWNrLCBjaGlwcywgYXZhdGFycywgYXZhdGFyRXh0cmEgfTtcbiAgICBpZiAoZmVsdE1hdHRlKSB7XG4gICAgICB0aGlzLmZlbHRQYXR0ZXJuID0gdGhpcy5jdHguY3JlYXRlUGF0dGVybihmZWx0TWF0dGUsICdyZXBlYXQnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMzIwLCBNYXRoLnJvdW5kKHJlY3Qud2lkdGggfHwgd2luZG93LmlubmVyV2lkdGgpKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoMjQwLCBNYXRoLnJvdW5kKHJlY3QuaGVpZ2h0IHx8IHdpbmRvdy5pbm5lckhlaWdodCkpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHc7XG4gICAgdGhpcy5oZWlnaHQgPSBoO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh3ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoaCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY29uc3QgcG9ydHJhaXQgPSBoID4gdyAqIDEuMDI7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA1MDAgfHwgdyA8IDcwMDtcbiAgICB0aGlzLmlzUG9ydHJhaXQgPSBwb3J0cmFpdDtcbiAgICB0aGlzLmlzQ29tcGFjdCA9IGNvbXBhY3Q7XG5cbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG5cbiAgICBpZiAocG9ydHJhaXQpIHtcbiAgICAgIC8vIE1vYmlsZS1GaXJzdCA1LVBsYXllciBQb3J0cmFpdCBMYXlvdXQ6XG4gICAgICAvLyAtIFRvcCBQYWlyIChjZW50ZXJlZCwgbm90IHN0dWNrIHRvIGVkZ2VzKTogTWFyY3VzICh0b3AtbGVmdCkgJiBKdWxpYW4gKHRvcC1yaWdodCkgXHUyMDE0IHZlcnRpY2FsIHN0YWNrIHBvZHNcbiAgICAgIC8vIC0gTWlkLUxlZnQgJiBNaWQtUmlnaHQ6IEV2ZWx5biAobGVmdCkgJiBOYWRpYSAocmlnaHQpIFx1MjAxNCBzYW1lIHZlcnRpY2FsIHN0YWNrIHBvZHNcbiAgICAgIC8vIC0gRGVhZC1DZW50ZXI6IFZlcnRpY2FsbHkgc3RhY2tlZCBQb3QgKFJvdW5kIC8gU3Rha2UgLyBQb3QgLyBDaGlwIFN0YWNrKSArIEV2ZW50IENhcHRpb24gYmVsb3dcbiAgICAgIC8vIC0gQm90dG9tLUNlbnRlcjogWW91ICh1bmlmaWVkIGhvcml6b250YWwgcG9kKSArIHNpbmdsZS1yb3cgQWN0aW9uIEJhciBiZWxvd1xuICAgICAgY29uc3QgdG9wU2FmZSA9IE1hdGgubWF4KDUyLCBNYXRoLm1pbig2NCwgaCAqIDAuMDY1KSk7XG4gICAgICBjb25zdCBib3R0b21Eb2NrSCA9IE1hdGgubWF4KDgyLCBNYXRoLm1pbig5NCwgaCAqIDAuMTEpKTtcbiAgICAgIGNvbnN0IHBsYXlUb3AgPSB0b3BTYWZlICsgNDtcbiAgICAgIGNvbnN0IHBsYXlCb3QgPSBoIC0gYm90dG9tRG9ja0g7XG4gICAgICBjb25zdCBwbGF5SCA9IE1hdGgubWF4KDQwMCwgcGxheUJvdCAtIHBsYXlUb3ApO1xuICAgICAgY29uc3QgdlNjYWxlID0gTWF0aC5tYXgoMC43NiwgTWF0aC5taW4oMS4wNCwgcGxheUggLyA2NjApKTtcbiAgICAgIGNvbnN0IG91dGVyUGFkID0gTWF0aC5tYXgoOCwgTWF0aC5yb3VuZCh3ICogMC4wMjIpKTtcblxuICAgICAgLy8gU2hhcmVkIHZlcnRpY2FsIHBvZCBkaW1lbnNpb25zIGZvciBhbGwgNCBBSSBib3RzIChQaWMvTmFtZS9DaGlwcyAtPiBDYXJkcyAtPiBTdGF0dXMpXG4gICAgICBjb25zdCBib3RQb2RXID0gTWF0aC5taW4oMTE0LCBNYXRoLm1heCg5MiwgTWF0aC5mbG9vcih3ICogMC4yNjgpKSk7XG4gICAgICBjb25zdCBib3RBdmF0YXJSID0gTWF0aC5yb3VuZCgxNSAqIHZTY2FsZSk7XG4gICAgICBjb25zdCBib3RJbmZvSCA9IE1hdGgucm91bmQoNzIgKiB2U2NhbGUpO1xuICAgICAgY29uc3QgYm90Q2FyZFNjYWxlID0gTWF0aC5taW4oMC40OSwgTWF0aC5tYXgoMC4zOCwgKGJvdFBvZFcgLyAyMTQpICogdlNjYWxlKSk7XG4gICAgICBjb25zdCBib3RDYXJkVyA9IDY4ICogYm90Q2FyZFNjYWxlO1xuICAgICAgY29uc3QgYm90Q2FyZEggPSA5NiAqIGJvdENhcmRTY2FsZTtcbiAgICAgIGNvbnN0IGJvdFRyYXlIID0gTWF0aC5yb3VuZChib3RDYXJkSCArIDEyICogdlNjYWxlKTtcbiAgICAgIGNvbnN0IGJvdFN0YXR1c0ggPSBNYXRoLnJvdW5kKDI1ICogdlNjYWxlKTtcbiAgICAgIGNvbnN0IGJvdFBvZEggPSBib3RJbmZvSCArIGJvdFRyYXlIICsgYm90U3RhdHVzSDtcbiAgICAgIGNvbnN0IGJvdENhcmRTcGFjaW5nID0gTWF0aC5tYXgoMTQsIE1hdGgubWluKDI1ICogYm90Q2FyZFNjYWxlLCAoYm90UG9kVyAtIGJvdENhcmRXIC0gMTQpICogMC41KSk7XG5cbiAgICAgIC8vIFRvcCBwYWlyIHN5bW1ldHJpY2FsbHkgcG9zaXRpb25lZCBmcm9tIGNlbnRlciAoY29tZm9ydGFibGUgZ2FwLCBjbGVhciBvZiBsZWZ0L3JpZ2h0IGVkZ2VzKVxuICAgICAgY29uc3QgdG9wR2FwID0gTWF0aC5tYXgoMTQsIE1hdGgubWluKDI4LCBNYXRoLnJvdW5kKHcgKiAwLjA1MikpKTtcbiAgICAgIGNvbnN0IHRvcE9mZnNldFggPSAoYm90UG9kVyArIHRvcEdhcCkgKiAwLjU7XG4gICAgICBjb25zdCB0b3BQb2RZID0gcGxheVRvcCArIGJvdFBvZEggKiAwLjUgKyA4O1xuXG4gICAgICAvLyBIdW1hbiAoQm90dG9tIHVuaWZpZWQgaG9yaXpvbnRhbCBwb2QpXG4gICAgICBjb25zdCBodVBvZFcgPSBNYXRoLm1pbigzNzYsIHcgLSBvdXRlclBhZCAqIDIpO1xuICAgICAgY29uc3QgaHVDYXJkU2NhbGUgPSBNYXRoLm1pbigwLjg0LCBNYXRoLm1heCgwLjY0LCAoaHVQb2RXIC8gNDQ1KSAqIHZTY2FsZSkpO1xuICAgICAgY29uc3QgaHVDYXJkVyA9IDY4ICogaHVDYXJkU2NhbGU7XG4gICAgICBjb25zdCBodUNhcmRIID0gOTYgKiBodUNhcmRTY2FsZTtcbiAgICAgIGNvbnN0IGh1UG9kSCA9IE1hdGgubWF4KE1hdGgucm91bmQoaHVDYXJkSCArIDM0ICogdlNjYWxlKSwgTWF0aC5yb3VuZCgxMDggKiB2U2NhbGUpKTtcbiAgICAgIGNvbnN0IGh1U3BsaXRYID0gTWF0aC5yb3VuZChodVBvZFcgKiAwLjQ4KTtcbiAgICAgIGNvbnN0IGh1QXZhdGFyUiA9IE1hdGgucm91bmQoMTkgKiB2U2NhbGUpO1xuICAgICAgY29uc3QgaHVQb2RZID0gcGxheUJvdCAtIGh1UG9kSCAqIDAuNSAtIE1hdGgucm91bmQoOCAqIHZTY2FsZSk7XG5cbiAgICAgIC8vIE1pZGRsZSBiYW5kIGJldHdlZW4gVG9wIFBhaXIgYW5kIFlvdVxuICAgICAgY29uc3QgdG9wQm90dG9tID0gdG9wUG9kWSArIGJvdFBvZEggKiAwLjU7XG4gICAgICBjb25zdCBodVRvcCA9IGh1UG9kWSAtIGh1UG9kSCAqIDAuNTtcbiAgICAgIGNvbnN0IG1pZEJhbmRIID0gTWF0aC5tYXgoMTcwLCBodVRvcCAtIHRvcEJvdHRvbSk7XG4gICAgICBjb25zdCBtaWRDZW50ZXJZID0gdG9wQm90dG9tICsgbWlkQmFuZEggKiAwLjQ1O1xuXG4gICAgICBjb25zdCBzaWRlQ2VudGVyWCA9IG91dGVyUGFkICsgYm90UG9kVyAqIDAuNTtcbiAgICAgIGNvbnN0IHNpZGVQb2RZID0gbWlkQ2VudGVyWTtcblxuICAgICAgLy8gQ2VudGVyIFBvdCByaWdodCBiZXR3ZWVuIEV2ZWx5biAmIE5hZGlhXG4gICAgICBjb25zdCBjZW50ZXJPcGVuVyA9IHcgLSAyICogKG91dGVyUGFkICsgYm90UG9kVyk7XG4gICAgICB0aGlzLnBvdE1heFcgPSBNYXRoLm1pbigxNTYsIE1hdGgubWF4KDExNCwgY2VudGVyT3BlblcgLSAxNCkpO1xuICAgICAgdGhpcy5wb3RQb3MgPSB7IHg6IGN4LCB5OiBtaWRDZW50ZXJZIH07XG4gICAgICB0aGlzLnBvdENhcHRpb25ZID0gTWF0aC5taW4oXG4gICAgICAgIGh1VG9wIC0gTWF0aC5yb3VuZCgyMiAqIHZTY2FsZSksXG4gICAgICAgIHNpZGVQb2RZICsgYm90UG9kSCAqIDAuNSArIE1hdGgucm91bmQoMjQgKiB2U2NhbGUpXG4gICAgICApO1xuICAgICAgdGhpcy5kZWNrUG9zID0geyB4OiBjeCwgeTogbWlkQ2VudGVyWSB9O1xuICAgICAgdGhpcy5zaG93RGVja1N0dWIgPSBmYWxzZTtcblxuICAgICAgY29uc3QgaHVMZWZ0WCA9IGN4IC0gaHVQb2RXICogMC41O1xuICAgICAgY29uc3QgaHVSaWdodFRyYXlDZW50ZXJYID0gaHVMZWZ0WCArIGh1U3BsaXRYICsgKGh1UG9kVyAtIGh1U3BsaXRYKSAqIDAuNTtcbiAgICAgIGNvbnN0IGh1Q2FyZFNwYWNpbmcgPSBNYXRoLm1pbig0NCAqIGh1Q2FyZFNjYWxlLCAoaHVQb2RXIC0gaHVTcGxpdFggLSBodUNhcmRXIC0gMTgpICogMC41KTtcblxuICAgICAgY29uc3QgbWFrZUJvdEFuY2hvciA9IChwb2RYOiBudW1iZXIsIHBvZFk6IG51bWJlcik6IFNlYXRBbmNob3IgPT4gKHtcbiAgICAgICAgcG9kWCxcbiAgICAgICAgcG9kWSxcbiAgICAgICAgcG9kVzogYm90UG9kVyxcbiAgICAgICAgcG9kSDogYm90UG9kSCxcbiAgICAgICAgbGF5b3V0OiAnc2lkZS12ZXJ0aWNhbCcsXG4gICAgICAgIHNwbGl0UG9zOiBib3RJbmZvSCxcbiAgICAgICAgc3RhdHVzSDogYm90U3RhdHVzSCxcbiAgICAgICAgY2FyZHNYOiBwb2RYLFxuICAgICAgICBjYXJkc1k6IHBvZFkgLSBib3RQb2RIICogMC41ICsgYm90SW5mb0ggKyBib3RUcmF5SCAqIDAuNSxcbiAgICAgICAgY2FyZFc6IGJvdENhcmRXLFxuICAgICAgICBjYXJkSDogYm90Q2FyZEgsXG4gICAgICAgIGNhcmRTY2FsZTogYm90Q2FyZFNjYWxlLFxuICAgICAgICBjYXJkU3BhY2luZzogYm90Q2FyZFNwYWNpbmcsXG4gICAgICAgIGF2YXRhclI6IGJvdEF2YXRhclIsXG4gICAgICB9KTtcblxuICAgICAgdGhpcy5zZWF0QW5jaG9ycyA9IFtcbiAgICAgICAge1xuICAgICAgICAgIC8vIDA6IFlvdSAoQm90dG9tIFVuaWZpZWQgSG9yaXpvbnRhbCBQb2QpXG4gICAgICAgICAgcG9kWDogY3gsXG4gICAgICAgICAgcG9kWTogaHVQb2RZLFxuICAgICAgICAgIHBvZFc6IGh1UG9kVyxcbiAgICAgICAgICBwb2RIOiBodVBvZEgsXG4gICAgICAgICAgbGF5b3V0OiAnaG9yaXpvbnRhbCcsXG4gICAgICAgICAgc3BsaXRQb3M6IGh1U3BsaXRYLFxuICAgICAgICAgIGNhcmRzWDogaHVSaWdodFRyYXlDZW50ZXJYLFxuICAgICAgICAgIGNhcmRzWTogaHVQb2RZIC0gNCxcbiAgICAgICAgICBjYXJkVzogaHVDYXJkVyxcbiAgICAgICAgICBjYXJkSDogaHVDYXJkSCxcbiAgICAgICAgICBjYXJkU2NhbGU6IGh1Q2FyZFNjYWxlLFxuICAgICAgICAgIGNhcmRTcGFjaW5nOiBNYXRoLm1heCgyNCwgaHVDYXJkU3BhY2luZyksXG4gICAgICAgICAgYXZhdGFyUjogaHVBdmF0YXJSLFxuICAgICAgICB9LFxuICAgICAgICAvLyAxOiBFdmVseW4gKE1pZC1MZWZ0IFZlcnRpY2FsIFN0YWNrIFBvZClcbiAgICAgICAgbWFrZUJvdEFuY2hvcihzaWRlQ2VudGVyWCwgc2lkZVBvZFkpLFxuICAgICAgICAvLyAyOiBNYXJjdXMgKFRvcC1MZWZ0LW9mLUNlbnRlciBWZXJ0aWNhbCBTdGFjayBQb2QpXG4gICAgICAgIG1ha2VCb3RBbmNob3IoY3ggLSB0b3BPZmZzZXRYLCB0b3BQb2RZKSxcbiAgICAgICAgLy8gMzogSnVsaWFuIChUb3AtUmlnaHQtb2YtQ2VudGVyIFZlcnRpY2FsIFN0YWNrIFBvZClcbiAgICAgICAgbWFrZUJvdEFuY2hvcihjeCArIHRvcE9mZnNldFgsIHRvcFBvZFkpLFxuICAgICAgICAvLyA0OiBOYWRpYSAoTWlkLVJpZ2h0IFZlcnRpY2FsIFN0YWNrIFBvZClcbiAgICAgICAgbWFrZUJvdEFuY2hvcih3IC0gc2lkZUNlbnRlclgsIHNpZGVQb2RZKSxcbiAgICAgIF07XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gTGFuZHNjYXBlIExheW91dCAoTW9iaWxlIExhbmRzY2FwZSA4NDR4MzkwLCBFZGl0b3IgfjgyMHB4LCBEZXNrdG9wIDEyODB4NzIwKVxuICAgIGNvbnN0IGlzU2hvcnQgPSBoIDwgNDYwO1xuICAgIGNvbnN0IGJvdHRvbURvY2tIID0gaXNTaG9ydCA/IDY2IDogODg7XG4gICAgY29uc3QgcGxheUggPSBoIC0gYm90dG9tRG9ja0g7XG5cbiAgICAvLyBTaGFyZWQgdmVydGljYWwgcG9kIGRpbWVuc2lvbnMgZm9yIGFsbCA0IEFJIGJvdHMgKFBpYy9OYW1lL0NoaXBzIC0+IENhcmRzIC0+IFN0YXR1cylcbiAgICBjb25zdCBhaUNhcmRTY2FsZSA9IGlzU2hvcnRcbiAgICAgID8gTWF0aC5taW4oMC4zOCwgaCAvIDk2MClcbiAgICAgIDogTWF0aC5taW4oMC41NiwgTWF0aC5taW4odyAvIDEyODAsIGggLyA3MjApICogMC42Mik7XG4gICAgY29uc3QgYWlDYXJkVyA9IDY4ICogYWlDYXJkU2NhbGU7XG4gICAgY29uc3QgYWlDYXJkSCA9IDk2ICogYWlDYXJkU2NhbGU7XG4gICAgY29uc3QgYWlBdmF0YXJSID0gaXNTaG9ydCA/IDExIDogMTc7XG5cbiAgICBjb25zdCBib3RQb2RXID0gaXNTaG9ydCA/IDExMCA6IE1hdGgubWluKDE0NCwgTWF0aC5tYXgoMTIyLCBNYXRoLmZsb29yKHcgKiAwLjEyNSkpKTtcbiAgICBjb25zdCBib3RJbmZvSCA9IGlzU2hvcnQgPyA1MiA6IDgwO1xuICAgIGNvbnN0IGJvdFRyYXlIID0gTWF0aC5yb3VuZChhaUNhcmRIICsgKGlzU2hvcnQgPyAxMCA6IDE0KSk7XG4gICAgY29uc3QgYm90U3RhdHVzSCA9IGlzU2hvcnQgPyAyMCA6IDI4O1xuICAgIGNvbnN0IGJvdFBvZEggPSBib3RJbmZvSCArIGJvdFRyYXlIICsgYm90U3RhdHVzSDtcbiAgICBjb25zdCBib3RDYXJkU3BhY2luZyA9IE1hdGgubWF4KDE0LCBNYXRoLm1pbigyNSAqIGFpQ2FyZFNjYWxlLCAoYm90UG9kVyAtIGFpQ2FyZFcgLSAxNCkgKiAwLjUpKTtcblxuICAgIC8vIFRvcCBwYWlyIHN5bW1ldHJpY2FsbHkgcG9zaXRpb25lZCBmcm9tIGNlbnRlciAoY29tZm9ydGFibGUgZ2FwLCBjbGVhciBvZiBlZGdlcylcbiAgICBjb25zdCB0b3BHYXAgPSBpc1Nob3J0ID8gMjQgOiBNYXRoLm1heCgyOCwgTWF0aC5taW4oNjQsIE1hdGgucm91bmQodyAqIDAuMDQ4KSkpO1xuICAgIGNvbnN0IHRvcE9mZnNldFggPSAoYm90UG9kVyArIHRvcEdhcCkgKiAwLjU7XG4gICAgY29uc3QgdG9wUG9kWSA9IChpc1Nob3J0ID8gOCA6IDE0KSArIGJvdFBvZEggKiAwLjU7XG5cbiAgICAvLyBIdW1hbiAoQm90dG9tLUNlbnRlciBVbmlmaWVkIEhvcml6b250YWwgUG9kKVxuICAgIGNvbnN0IGh1Q2FyZFNjYWxlID0gaXNTaG9ydFxuICAgICAgPyBNYXRoLm1pbigwLjU2LCBoIC8gNjUwKVxuICAgICAgOiBNYXRoLm1pbigwLjksIE1hdGgubWluKHcgLyAxMjgwLCBoIC8gNzIwKSAqIDAuOTQpO1xuICAgIGNvbnN0IGh1Q2FyZFcgPSA2OCAqIGh1Q2FyZFNjYWxlO1xuICAgIGNvbnN0IGh1Q2FyZEggPSA5NiAqIGh1Q2FyZFNjYWxlO1xuICAgIGNvbnN0IGh1QXZhdGFyUiA9IGlzU2hvcnQgPyAxNSA6IDIyO1xuICAgIGNvbnN0IGh1SW5mb1cgPSBpc1Nob3J0ID8gMTcyIDogMjE0O1xuICAgIGNvbnN0IGh1Q2FyZHNXID0gaXNTaG9ydCA/IDE0MiA6IDIxNDtcbiAgICBjb25zdCBodVBvZFcgPSBNYXRoLm1pbih3IC0gMjgsIGh1SW5mb1cgKyBodUNhcmRzVyk7XG4gICAgY29uc3QgaHVQb2RIID0gTWF0aC5tYXgoTWF0aC5yb3VuZChodUNhcmRIICsgKGlzU2hvcnQgPyAxOCA6IDI2KSksIGlzU2hvcnQgPyA3MCA6IDEwOCk7XG4gICAgY29uc3QgaHVQb2RZID0gcGxheUggLSBodVBvZEggKiAwLjUgLSAoaXNTaG9ydCA/IDQgOiAxMCk7XG5cbiAgICAvLyBNaWRkbGUgYmFuZCBiZXR3ZWVuIFRvcCBQYWlyIGFuZCBZb3VcbiAgICBjb25zdCBwb3RUb3AgPSB0b3BQb2RZICsgYm90UG9kSCAqIDAuNTtcbiAgICBjb25zdCBwb3RCb3QgPSBodVBvZFkgLSBodVBvZEggKiAwLjU7XG4gICAgY29uc3QgbWlkQ2VudGVyWSA9IHBvdFRvcCArIChwb3RCb3QgLSBwb3RUb3ApICogMC40ODtcblxuICAgIC8vIFNpZGUgUG9kcyAoRXZlbHluIExlZnQgJiBOYWRpYSBSaWdodClcbiAgICBjb25zdCBzaWRlQ2VudGVyWCA9IE1hdGgubWF4KGJvdFBvZFcgKiAwLjUgKyAxNCwgTWF0aC5taW4odyAqIDAuMTMsIDE1MikpO1xuICAgIGNvbnN0IHNpZGVQb2RZID0gTWF0aC5tYXgoXG4gICAgICBib3RQb2RIICogMC41ICsgMTQsXG4gICAgICBNYXRoLm1pbihwbGF5SCAtIGJvdFBvZEggKiAwLjUgLSAxMCwgbWlkQ2VudGVyWSlcbiAgICApO1xuXG4gICAgLy8gQ2VudGVyZWQgdmVydGljYWwgUG90IGJldHdlZW4gRXZlbHluICYgTmFkaWEgYW5kIGJldHdlZW4gVG9wIFBhaXIgJiBZb3VcbiAgICB0aGlzLnBvdE1heFcgPSBpc1Nob3J0ID8gMTUwIDogMTg2O1xuICAgIHRoaXMucG90UG9zID0geyB4OiBjeCwgeTogbWlkQ2VudGVyWSB9O1xuICAgIHRoaXMucG90Q2FwdGlvblkgPSBpc1Nob3J0XG4gICAgICA/IE1hdGgubWluKHBvdEJvdCAtIDEyLCBtaWRDZW50ZXJZICsgNTYpXG4gICAgICA6IE1hdGgubWluKHBvdEJvdCAtIDIwLCBtaWRDZW50ZXJZICsgMTAyKTtcbiAgICB0aGlzLnNob3dEZWNrU3R1YiA9IHcgPj0gMTA0MCAmJiAhaXNTaG9ydDtcbiAgICB0aGlzLmRlY2tQb3MgPSB7XG4gICAgICB4OiBjeCAtIDE3MCxcbiAgICAgIHk6IHRoaXMucG90UG9zLnksXG4gICAgfTtcblxuICAgIGNvbnN0IGh1TGVmdFggPSBjeCAtIGh1UG9kVyAqIDAuNTtcbiAgICBjb25zdCBodVNwbGl0WCA9IE1hdGgucm91bmQoaHVQb2RXICogKGh1SW5mb1cgLyAoaHVJbmZvVyArIGh1Q2FyZHNXKSkpO1xuXG4gICAgY29uc3QgbWFrZUJvdEFuY2hvciA9IChwb2RYOiBudW1iZXIsIHBvZFk6IG51bWJlcik6IFNlYXRBbmNob3IgPT4gKHtcbiAgICAgIHBvZFgsXG4gICAgICBwb2RZLFxuICAgICAgcG9kVzogYm90UG9kVyxcbiAgICAgIHBvZEg6IGJvdFBvZEgsXG4gICAgICBsYXlvdXQ6ICdzaWRlLXZlcnRpY2FsJyxcbiAgICAgIHNwbGl0UG9zOiBib3RJbmZvSCxcbiAgICAgIHN0YXR1c0g6IGJvdFN0YXR1c0gsXG4gICAgICBjYXJkc1g6IHBvZFgsXG4gICAgICBjYXJkc1k6IHBvZFkgLSBib3RQb2RIICogMC41ICsgYm90SW5mb0ggKyBib3RUcmF5SCAqIDAuNSxcbiAgICAgIGNhcmRXOiBhaUNhcmRXLFxuICAgICAgY2FyZEg6IGFpQ2FyZEgsXG4gICAgICBjYXJkU2NhbGU6IGFpQ2FyZFNjYWxlLFxuICAgICAgY2FyZFNwYWNpbmc6IGJvdENhcmRTcGFjaW5nLFxuICAgICAgYXZhdGFyUjogYWlBdmF0YXJSLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zZWF0QW5jaG9ycyA9IFtcbiAgICAgIHtcbiAgICAgICAgLy8gMDogWW91XG4gICAgICAgIHBvZFg6IGN4LFxuICAgICAgICBwb2RZOiBodVBvZFksXG4gICAgICAgIHBvZFc6IGh1UG9kVyxcbiAgICAgICAgcG9kSDogaHVQb2RILFxuICAgICAgICBsYXlvdXQ6ICdob3Jpem9udGFsJyxcbiAgICAgICAgc3BsaXRQb3M6IGh1U3BsaXRYLFxuICAgICAgICBjYXJkc1g6IGh1TGVmdFggKyBodVNwbGl0WCArIChodVBvZFcgLSBodVNwbGl0WCkgKiAwLjUsXG4gICAgICAgIGNhcmRzWTogaHVQb2RZIC0gKGlzU2hvcnQgPyAyIDogMyksXG4gICAgICAgIGNhcmRXOiBodUNhcmRXLFxuICAgICAgICBjYXJkSDogaHVDYXJkSCxcbiAgICAgICAgY2FyZFNjYWxlOiBodUNhcmRTY2FsZSxcbiAgICAgICAgY2FyZFNwYWNpbmc6IE1hdGgubWluKDQ2ICogaHVDYXJkU2NhbGUsIChodVBvZFcgLSBodVNwbGl0WCAtIGh1Q2FyZFcgLSAxOCkgKiAwLjUpLFxuICAgICAgICBhdmF0YXJSOiBodUF2YXRhclIsXG4gICAgICB9LFxuICAgICAgLy8gMTogRXZlbHluIChMZWZ0IFZlcnRpY2FsIFN0YWNrIFBvZClcbiAgICAgIG1ha2VCb3RBbmNob3Ioc2lkZUNlbnRlclgsIHNpZGVQb2RZKSxcbiAgICAgIC8vIDI6IE1hcmN1cyAoVG9wLUxlZnQtb2YtQ2VudGVyIFZlcnRpY2FsIFN0YWNrIFBvZClcbiAgICAgIG1ha2VCb3RBbmNob3IoY3ggLSB0b3BPZmZzZXRYLCB0b3BQb2RZKSxcbiAgICAgIC8vIDM6IEp1bGlhbiAoVG9wLVJpZ2h0LW9mLUNlbnRlciBWZXJ0aWNhbCBTdGFjayBQb2QpXG4gICAgICBtYWtlQm90QW5jaG9yKGN4ICsgdG9wT2Zmc2V0WCwgdG9wUG9kWSksXG4gICAgICAvLyA0OiBOYWRpYSAoUmlnaHQgVmVydGljYWwgU3RhY2sgUG9kKVxuICAgICAgbWFrZUJvdEFuY2hvcih3IC0gc2lkZUNlbnRlclgsIHNpZGVQb2RZKSxcbiAgICBdO1xuICB9XG5cbiAgcHVibGljIGdldFNlYXRDaGlwT3JpZ2luKHNlYXRJbmRleDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBhID0gdGhpcy5zZWF0QW5jaG9yc1tzZWF0SW5kZXhdID8/IHRoaXMuc2VhdEFuY2hvcnNbMF07XG4gICAgcmV0dXJuIHsgeDogYS5wb2RYLCB5OiBhLnBvZFkgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQb3RQb3NpdGlvbigpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7IC4uLnRoaXMucG90UG9zIH07XG4gIH1cblxuICBwdWJsaWMgc3Bhd25XaW5TcGFya2xlcyhzZWF0SW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGFuY2hvciA9IHRoaXMuc2VhdEFuY2hvcnNbc2VhdEluZGV4XTtcbiAgICBpZiAoIWFuY2hvcikgcmV0dXJuO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzY7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDM2ICsgTWF0aC5yYW5kb20oKSAqIDAuMztcbiAgICAgIGNvbnN0IHNwZWVkID0gNDUgKyBNYXRoLnJhbmRvbSgpICogMTQ1O1xuICAgICAgdGhpcy5zcGFya2xlcy5wdXNoKHtcbiAgICAgICAgeDogYW5jaG9yLmNhcmRzWCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDcwLFxuICAgICAgICB5OiBhbmNob3IuY2FyZHNZICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzYsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gMzAsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNzUgKyBNYXRoLnJhbmRvbSgpICogMC42NSxcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICAgIGh1ZTogNDAgKyBNYXRoLnJhbmRvbSgpICogMTYsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtsZXNbaV07XG4gICAgICBzLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocy5saWZlID49IHMubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnNwYXJrbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMudnkgKz0gMTIwICogZHQ7XG4gICAgICBzLnZ4ICo9IDAuOTg1O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc1BvaW50T25QbGF5ZXJDYXJkcyhjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB4ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCB5ID0gY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIGNvbnN0IHIgPSB0aGlzLnBsYXllckNhcmRSZWN0O1xuICAgIHJldHVybiB4ID49IHIueCAmJiB4IDw9IHIueCArIHIudyAmJiB5ID49IHIueSAmJiB5IDw9IHIueSArIHIuaDtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc3RhdGU6IFJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIHRoaXMuZHJhd0JhY2tncm91bmQoY3R4LCBzdGF0ZS5lbGFwc2VkKTtcblxuICAgIGlmIChzdGF0ZS5waGFzZSAhPT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5kcmF3Q2VudGVyUG90KGN0eCwgc3RhdGUpO1xuICAgICAgaWYgKHRoaXMuc2hvd0RlY2tTdHViKSB7XG4gICAgICAgIHRoaXMuZHJhd0RlY2tTdHViKGN0eCwgc3RhdGUpO1xuICAgICAgfVxuICAgICAgdGhpcy5kcmF3U2VhdHMoY3R4LCBzdGF0ZSk7XG4gICAgICB0aGlzLmRyYXdEZWFsaW5nQ2FyZHMoY3R4LCBzdGF0ZSk7XG4gICAgICB0aGlzLmRyYXdGbHlpbmdDaGlwcyhjdHgsIHN0YXRlLmZseWluZ0NoaXBzKTtcbiAgICAgIHRoaXMuZHJhd1NwYXJrbGVzKGN0eCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZHJhd1RpdGxlVGFibGVQcm9wcyhjdHgsIHN0YXRlLmVsYXBzZWQpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWNrZ3JvdW5kKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBlbGFwc2VkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG5cbiAgICAvLyAxLiBGdWxsLXNjcmVlbiBlZGdlLXRvLWVkZ2UgZW1lcmFsZCBncmVlbiBtYXR0ZSBmZWx0ICh6ZXJvIHdvb2QgYm9yZGVycyEpXG4gICAgaWYgKHRoaXMuZmVsdFBhdHRlcm4pIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gdGhpcy5mZWx0UGF0dGVybjtcbiAgICAgIC8vIFNjYWxlIHBhdHRlcm4gZ2VudGx5IHNvIGZlbHQgd2VhdmUgc3RheXMgZmluZSBhbmQgbWF0dGUgb24gYm90aCBtb2JpbGUgYW5kIGRlc2t0b3BcbiAgICAgIGNvbnN0IHNjYWxlID0gMC41O1xuICAgICAgY3R4LnNjYWxlKHNjYWxlLCBzY2FsZSk7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdyAvIHNjYWxlLCBoIC8gc2NhbGUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgYmFzZUdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICAgIHcgKiAwLjUsXG4gICAgICAgIGggKiAwLjQ1LFxuICAgICAgICAzMCxcbiAgICAgICAgdyAqIDAuNSxcbiAgICAgICAgaCAqIDAuNSxcbiAgICAgICAgTWF0aC5tYXgodywgaCkgKiAwLjcyXG4gICAgICApO1xuICAgICAgYmFzZUdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMTM2MDNlJyk7XG4gICAgICBiYXNlR3JhZC5hZGRDb2xvclN0b3AoMC42NSwgJyMwZDRhMzAnKTtcbiAgICAgIGJhc2VHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzA4MzMyMScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGJhc2VHcmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIDIuIFNvZnQgbWF0dGUgb3ZlcmhlYWQgc3BvdGxpZ2h0IGNlbnRlcmVkIG9uIHRoZSBwb3QgKG5vIGhhcnNoIHNwZWN1bGFyIGdsYXJlKVxuICAgIGNvbnN0IHB1bHNlID0gMC4wNTUgKyBNYXRoLnNpbihlbGFwc2VkICogMS4wKSAqIDAuMDEyO1xuICAgIGNvbnN0IHNwb3QgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLnBvdFBvcy54LFxuICAgICAgdGhpcy5wb3RQb3MueSxcbiAgICAgIDEyLFxuICAgICAgdGhpcy5wb3RQb3MueCxcbiAgICAgIHRoaXMucG90UG9zLnksXG4gICAgICBNYXRoLm1heCh3LCBoKSAqIDAuNTJcbiAgICApO1xuICAgIHNwb3QuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDExNiwgMjI0LCAxNjgsICR7cHVsc2UudG9GaXhlZCgzKX0pYCk7XG4gICAgc3BvdC5hZGRDb2xvclN0b3AoMC42LCAncmdiYSgxOCwgOTYsIDYyLCAwLjA0KScpO1xuICAgIHNwb3QuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDQsIDIyLCAxNCwgMC4zNCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3BvdDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyAzLiBTdWJ0bGUgZWRnZSBtYXR0ZSBzaGFkaW5nIChkZWVwIGVtZXJhbGQsIG5ldmVyIGJsYWNrL2Jyb3duIHdvb2QpXG4gICAgY29uc3QgdmlnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdyAqIDAuNSxcbiAgICAgIGggKiAwLjQ4LFxuICAgICAgTWF0aC5taW4odywgaCkgKiAwLjM4LFxuICAgICAgdyAqIDAuNSxcbiAgICAgIGggKiAwLjUsXG4gICAgICBNYXRoLm1heCh3LCBoKSAqIDAuNzhcbiAgICApO1xuICAgIHZpZy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMCwgMCwgMCwgMCknKTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDMsIDE4LCAxMiwgMC40MiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdmlnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpdGxlVGFibGVQcm9wcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgZWxhcHNlZDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjU0O1xuICAgIGNvbnN0IGZhbkNhcmRzOiBDYXJkW10gPSBbXG4gICAgICB7IHN1aXQ6ICdzcGFkZXMnLCByYW5rOiAxNCwgaWQ6ICd0MScgfSxcbiAgICAgIHsgc3VpdDogJ3NwYWRlcycsIHJhbms6IDEzLCBpZDogJ3QyJyB9LFxuICAgICAgeyBzdWl0OiAnc3BhZGVzJywgcmFuazogMTIsIGlkOiAndDMnIH0sXG4gICAgXTtcbiAgICBjb25zdCBzY2FsZSA9IE1hdGgubWluKDEuMCwgTWF0aC5taW4odGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpIC8gNTIwKTtcbiAgICBjb25zdCBib2IgPSBNYXRoLnNpbihlbGFwc2VkICogMS40KSAqIDMuNTtcblxuICAgIGZhbkNhcmRzLmZvckVhY2goKGNhcmQsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb2Zmc2V0ID0gaWR4IC0gMTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKGN4ICsgb2Zmc2V0ICogNDggKiBzY2FsZSwgY3kgKyA5NSAqIHNjYWxlICsgTWF0aC5hYnMob2Zmc2V0KSAqIDcgKyBib2IpO1xuICAgICAgY3R4LnJvdGF0ZShvZmZzZXQgKiAwLjEzKTtcbiAgICAgIHRoaXMuZHJhd1NpbmdsZUNhcmQoY3R4LCBjYXJkLCAxLCA3MiAqIHNjYWxlLCAxMDIgKiBzY2FsZSwgZmFsc2UpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZHJhd0NoaXBTdGFja1Zpc3VhbChjdHgsIGN4IC0gMTM1ICogc2NhbGUsIGN5ICsgODggKiBzY2FsZSwgNCwgMiwgMzAgKiBzY2FsZSk7XG4gICAgdGhpcy5kcmF3Q2hpcFN0YWNrVmlzdWFsKGN0eCwgY3ggKyAxMzUgKiBzY2FsZSwgY3kgKyA5MiAqIHNjYWxlLCA1LCAwLCAzMCAqIHNjYWxlKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RlY2tTdHViKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogUmVuZGVyU3RhdGUpOiB2b2lkIHtcbiAgICBpZiAoc3RhdGUucGhhc2UgPT09ICd0aXRsZScpIHJldHVybjtcbiAgICBjb25zdCBjdyA9IDQwO1xuICAgIGNvbnN0IGNoID0gY3cgKiAxLjQ7XG4gICAgY29uc3QgeCA9IHRoaXMuZGVja1Bvcy54O1xuICAgIGNvbnN0IHkgPSB0aGlzLmRlY2tQb3MueTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZSh4IC0gaSAqIDEuNSwgeSAtIGkgKiAyKTtcbiAgICAgIHRoaXMuZHJhd0NhcmRCYWNrKGN0eCwgY3csIGNoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2VudGVyUG90KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogUmVuZGVyU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMucG90UG9zO1xuICAgIGNvbnN0IGlzU2hvcnRMYW5kID0gIXRoaXMuaXNQb3J0cmFpdCAmJiB0aGlzLmhlaWdodCA8IDQ2MDtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5pc0NvbXBhY3QgfHwgdGhpcy5pc1BvcnRyYWl0O1xuXG4gICAgY29uc3QgcGxhcXVlVyA9IE1hdGgubWluKHRoaXMucG90TWF4VywgY29tcGFjdCA/IDE0OCA6IDE4Mik7XG4gICAgY29uc3QgcGxhcXVlSCA9IGlzU2hvcnRMYW5kID8gNzggOiBjb21wYWN0ID8gMTA0IDogMTE4O1xuICAgIGNvbnN0IGNoaXBTaXplID0gaXNTaG9ydExhbmQgPyAxOCA6IGNvbXBhY3QgPyAyMSA6IDI2O1xuICAgIGNvbnN0IHB4ID0geCAtIHBsYXF1ZVcgKiAwLjU7XG4gICAgY29uc3QgcHkgPSB5IC0gcGxhcXVlSCAqIDAuNSAtIChpc1Nob3J0TGFuZCA/IDEwIDogMTQpO1xuICAgIGNvbnN0IHB1bHNlU2NhbGUgPSAxICsgZWFzZU91dFF1YWQoc3RhdGUucG90UHVsc2UpICogMC4wNDU7XG4gICAgY29uc3Qgc2hvd25Qb3QgPSBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHN0YXRlLmRpc3BsYXlQb3QpKTtcblxuICAgIC8vIFNvZnQgY2VudGVyZWQgdmVydGljYWwtb3ZhbCBmZWx0IGhhbG8gZnJhbWluZyB0aGUgY2VudHJhbCBwb3RcbiAgICBjb25zdCByaW5nUnggPSBwbGFxdWVXICogMC41ICsgKGNvbXBhY3QgPyAxMCA6IDE4KTtcbiAgICBjb25zdCByaW5nUnkgPSBwbGFxdWVIICogMC41ICsgKGlzU2hvcnRMYW5kID8gMjAgOiAzMCk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoeCwgeSArIChpc1Nob3J0TGFuZCA/IDIgOiA2KSwgcmluZ1J4LCByaW5nUnksIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNSwgMjQsIDE1LCAwLjI0KSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMjYsIDE5MCwgMTA2LCAwLjIyKSc7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBWZXJ0aWNhbCBQb3QgUGxhcXVlIChSb3VuZCAtPiBTdGFrZSAtPiBEaXZpZGVyIC0+IFBPVCAtPiBBbW91bnQpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHgsIHB5ICsgcGxhcXVlSCAqIDAuNSk7XG4gICAgY3R4LnNjYWxlKHB1bHNlU2NhbGUsIHB1bHNlU2NhbGUpO1xuICAgIGN0eC50cmFuc2xhdGUoLXgsIC0ocHkgKyBwbGFxdWVIICogMC41KSk7XG4gICAgdGhpcy5yb3VuZFJlY3RQYXRoKGN0eCwgcHgsIHB5LCBwbGFxdWVXLCBwbGFxdWVILCAxNCk7XG4gICAgY29uc3QgcGxhcXVlR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChweCwgcHksIHB4LCBweSArIHBsYXF1ZUgpO1xuICAgIHBsYXF1ZUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDgsIDMwLCAyMCwgMC45NCknKTtcbiAgICBwbGFxdWVHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1LCAxOSwgMTMsIDAuOTUpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHBsYXF1ZUdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMS40ICsgc3RhdGUucG90UHVsc2UgKiAwLjk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjQ2LCAyMDgsIDExMiwgJHsoMC42NSArIHN0YXRlLnBvdFB1bHNlICogMC4zNSkudG9GaXhlZCgzKX0pYDtcbiAgICBpZiAoc3RhdGUucG90UHVsc2UgPiAwLjA1KSB7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBgcmdiYSgyNDYsIDIwOCwgMTEyLCAkeyhzdGF0ZS5wb3RQdWxzZSAqIDAuNDUpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDE0ICogc3RhdGUucG90UHVsc2U7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2hhZG93Q29sb3IgPSAndHJhbnNwYXJlbnQnO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG5cbiAgICAvLyBSb3cgMTogUk9VTkRcbiAgICBjdHguZmlsbFN0eWxlID0gJyNkN2MzOGEnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2lzU2hvcnRMYW5kID8gOS41IDogY29tcGFjdCA/IDEwLjUgOiAxMS41fXB4ICR7VUlfRk9OVH1gO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgIGBST1VORCAke3N0YXRlLnJvdW5kfWAsXG4gICAgICB4LFxuICAgICAgcHkgKyBwbGFxdWVIICogMC4xNixcbiAgICAgIHBsYXF1ZVcgLSAxNFxuICAgICk7XG5cbiAgICAvLyBSb3cgMjogU1RBS0VcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmNWRjOTMnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2lzU2hvcnRMYW5kID8gMTAuNSA6IGNvbXBhY3QgPyAxMS41IDogMTIuNX1weCAke1VJX0ZPTlR9YDtcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBgU1RBS0UgJHtzdGF0ZS5jdXJyZW50U3Rha2UudG9Mb2NhbGVTdHJpbmcoKX1gLFxuICAgICAgeCxcbiAgICAgIHB5ICsgcGxhcXVlSCAqIDAuMzQsXG4gICAgICBwbGFxdWVXIC0gMTRcbiAgICApO1xuXG4gICAgLy8gU3VidGxlIGhhaXJsaW5lIGRpdmlkZXJcbiAgICBjb25zdCBkaXZZID0gcHkgKyBwbGFxdWVIICogMC40ODtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMjYsIDE5MCwgMTA2LCAwLjI0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocHggKyAxNCwgZGl2WSk7XG4gICAgY3R4LmxpbmVUbyhweCArIHBsYXF1ZVcgLSAxNCwgZGl2WSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gUm93IDM6IFBPVCBsYWJlbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2I5ZDRjNCc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7aXNTaG9ydExhbmQgPyA5IDogY29tcGFjdCA/IDEwIDogMTF9cHggJHtVSV9GT05UfWA7XG4gICAgY3R4LmZpbGxUZXh0KCdQT1QnLCB4LCBweSArIHBsYXF1ZUggKiAwLjYyLCBwbGFxdWVXIC0gMTQpO1xuXG4gICAgLy8gUm93IDQ6IEJpZyBjcmlzcCBwb3QgdG90YWxcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgIGN0eC5mb250ID0gYDgwMCAke2lzU2hvcnRMYW5kID8gMjAgOiBjb21wYWN0ID8gMjQgOiAyOH1weCAke1VJX0ZPTlR9YDtcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBzaG93blBvdC50b0xvY2FsZVN0cmluZygpLFxuICAgICAgeCxcbiAgICAgIHB5ICsgcGxhcXVlSCAqIDAuODMsXG4gICAgICBwbGFxdWVXIC0gMTJcbiAgICApO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBWaXN1YWwgY2hpcCBzdGFja3MgbmVhdGx5IGNlbnRlcmVkIGRpcmVjdGx5IGJlbG93IHRoZSB2ZXJ0aWNhbCBwbGFxdWVcbiAgICBjb25zdCBkZW5vbXMgPSBbXG4gICAgICB7IHZhbHVlOiA1MDAsIGlkeDogMyB9LFxuICAgICAgeyB2YWx1ZTogMTAwLCBpZHg6IDIgfSxcbiAgICAgIHsgdmFsdWU6IDI1LCBpZHg6IDEgfSxcbiAgICAgIHsgdmFsdWU6IDEwLCBpZHg6IDAgfSxcbiAgICBdO1xuICAgIGxldCByZW0gPSBzdGF0ZS5wb3Q7XG4gICAgY29uc3Qgc3RhY2tzOiBBcnJheTx7IGlkeDogbnVtYmVyOyBjb3VudDogbnVtYmVyIH0+ID0gW107XG4gICAgZm9yIChjb25zdCBkIG9mIGRlbm9tcykge1xuICAgICAgY29uc3QgY250ID0gTWF0aC5taW4oNSwgTWF0aC5mbG9vcihyZW0gLyBkLnZhbHVlKSk7XG4gICAgICBpZiAoY250ID4gMCkge1xuICAgICAgICBzdGFja3MucHVzaCh7IGlkeDogZC5pZHgsIGNvdW50OiBjbnQgfSk7XG4gICAgICAgIHJlbSAtPSBjbnQgKiBkLnZhbHVlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoc3RhY2tzLmxlbmd0aCA9PT0gMCAmJiBzdGF0ZS5wb3QgPiAwKSB7XG4gICAgICBzdGFja3MucHVzaCh7IGlkeDogMCwgY291bnQ6IDEgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgdG90YWxXID0gc3RhY2tzLmxlbmd0aCAqIChjaGlwU2l6ZSAqIDAuOTQpO1xuICAgIGNvbnN0IHN0YXJ0WCA9IHggLSB0b3RhbFcgKiAwLjUgKyBjaGlwU2l6ZSAqIDAuNDc7XG4gICAgY29uc3QgY2hpcEJhc2VZID0gcHkgKyBwbGFxdWVIICsgKGlzU2hvcnRMYW5kID8gMTYgOiBjb21wYWN0ID8gMjIgOiAyNik7XG4gICAgc3RhY2tzLmZvckVhY2goKHN0LCBpKSA9PiB7XG4gICAgICB0aGlzLmRyYXdDaGlwU3RhY2tWaXN1YWwoXG4gICAgICAgIGN0eCxcbiAgICAgICAgc3RhcnRYICsgaSAqIChjaGlwU2l6ZSAqIDAuOTQpLFxuICAgICAgICBjaGlwQmFzZVksXG4gICAgICAgIHN0LmNvdW50LFxuICAgICAgICBzdC5pZHgsXG4gICAgICAgIGNoaXBTaXplXG4gICAgICApO1xuICAgIH0pO1xuXG4gICAgLy8gQ2xlYW4gMS1saW5lIGFjdGlvbiBmZWVkL2Jhbm5lciBjZW50ZXJlZCBiZWxvdyB0aGUgcG90XG4gICAgY29uc3QgY2FwdGlvbiA9IHN0YXRlLnNpZGVTaG93QmFubmVyIHx8IChzdGF0ZS5waGFzZSAhPT0gJ3JvdW5kX292ZXInID8gc3RhdGUubGFzdEV2ZW50TWVzc2FnZSA6ICcnKTtcbiAgICBpZiAoY2FwdGlvbikge1xuICAgICAgY29uc3QgY2FwWSA9IE1hdGgubWF4KGNoaXBCYXNlWSArIChpc1Nob3J0TGFuZCA/IDE4IDogMjQpLCB0aGlzLnBvdENhcHRpb25ZKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZm9udCA9IGA2MDAgJHtpc1Nob3J0TGFuZCA/IDExLjUgOiBjb21wYWN0ID8gMTIgOiAxM31weCAke1VJX0ZPTlR9YDtcbiAgICAgIGNvbnN0IG1heFcgPSBNYXRoLm1pbih0aGlzLndpZHRoIC0gMzYsIGNvbXBhY3QgPyAzMDAgOiAzOTApO1xuICAgICAgY29uc3QgbWVhc3VyZWQgPSBNYXRoLm1pbihtYXhXLCBNYXRoLmNlaWwoY3R4Lm1lYXN1cmVUZXh0KGNhcHRpb24pLndpZHRoKSArIDIyKTtcbiAgICAgIGNvbnN0IGNhcEggPSBpc1Nob3J0TGFuZCA/IDIwIDogMjI7XG4gICAgICB0aGlzLnJvdW5kUmVjdFBhdGgoY3R4LCB4IC0gbWVhc3VyZWQgKiAwLjUsIGNhcFkgLSBjYXBIICogMC41LCBtZWFzdXJlZCwgY2FwSCwgMTEpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDUsIDIyLCAxNCwgMC43OCknO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjE2LCAxNzgsIDkyLCAwLjMyKSc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2U4ZjVlZCc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQoY2FwdGlvbiwgeCwgY2FwWSArIDAuNSwgbWVhc3VyZWQgLSAxNCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NoaXBTdGFja1Zpc3VhbChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgY291bnQ6IG51bWJlcixcbiAgICBkZW5vbUluZGV4OiBudW1iZXIsXG4gICAgc2l6ZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBZID0gTWF0aC5tYXgoMi4yLCBzaXplICogMC4xKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHkgPSBjeSAtIGkgKiBzdGVwWTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgwLDAsMCwwLjQpJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gNDtcbiAgICAgIGN0eC5zaGFkb3dPZmZzZXRZID0gMjtcbiAgICAgIHRoaXMuZHJhd1NpbmdsZUNoaXAoY3R4LCBjeCwgeSwgc2l6ZSwgZGVub21JbmRleCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NpbmdsZUNoaXAoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHNpemU6IG51bWJlcixcbiAgICBkZW5vbUluZGV4OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgaWR4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMywgZGVub21JbmRleCkpO1xuICAgIGlmICh0aGlzLmFzc2V0cy5jaGlwcykge1xuICAgICAgY29uc3QgY2VsbFcgPSB0aGlzLmFzc2V0cy5jaGlwcy53aWR0aCAvIDQ7XG4gICAgICBjb25zdCBjZWxsSCA9IHRoaXMuYXNzZXRzLmNoaXBzLmhlaWdodDtcbiAgICAgIGN0eC5kcmF3SW1hZ2UoXG4gICAgICAgIHRoaXMuYXNzZXRzLmNoaXBzLFxuICAgICAgICBpZHggKiBjZWxsVyxcbiAgICAgICAgMCxcbiAgICAgICAgY2VsbFcsXG4gICAgICAgIGNlbGxILFxuICAgICAgICBjeCAtIHNpemUgKiAwLjUsXG4gICAgICAgIGN5IC0gc2l6ZSAqIDAuNSxcbiAgICAgICAgc2l6ZSxcbiAgICAgICAgc2l6ZVxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgY29sb3JzID0gWycjMWI4YTVhJywgJyMxZTViYTgnLCAnI2I0MjMzNCcsICcjMWYxZjI0J107XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgc2l6ZSAqIDAuNDgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcnNbaWR4XTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZThjNzc1JztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTZWF0cyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGF0ZS5zZWF0cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc2VhdCA9IHN0YXRlLnNlYXRzW2ldO1xuICAgICAgY29uc3QgYW5jaG9yID0gdGhpcy5zZWF0QW5jaG9yc1tpXTtcbiAgICAgIGlmICghYW5jaG9yKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgaXNBY3RpdmVUdXJuID1cbiAgICAgICAgc3RhdGUucGhhc2UgPT09ICdiZXR0aW5nJyAmJlxuICAgICAgICAhc3RhdGUudHVyblRyYW5zaXRpb25pbmcgJiZcbiAgICAgICAgc3RhdGUuYWN0aXZlU2VhdCA9PT0gaSAmJlxuICAgICAgICAhc2VhdC5pc0ZvbGRlZCAmJlxuICAgICAgICAhc2VhdC5pc091dDtcbiAgICAgIGNvbnN0IGlzV2lubmVyID1cbiAgICAgICAgc3RhdGUucGhhc2UgPT09ICdyb3VuZF9vdmVyJyAmJiBzdGF0ZS5zaG93ZG93bj8ud2lubmVySW5kZXggPT09IGk7XG5cbiAgICAgIC8vIDEuIFNlbGYtY29udGFpbmVkIHBvZCBjb250YWluZXIgKyBwbGF5ZXIgaW5mbyAoYXZhdGFyLCBuYW1lLCBjaGlwcywgc3RhdHVzLCBoYW5kKVxuICAgICAgdGhpcy5kcmF3U2VhdFBvZChjdHgsIHNlYXQsIGFuY2hvciwgc3RhdGUsIGlzQWN0aXZlVHVybiwgaXNXaW5uZXIpO1xuXG4gICAgICAvLyAyLiBQbGF5ZXIncyAzIGNhcmRzIG5lYXRseSBpbnNpZGUgdGhlIHBvZCdzIGludGVncmF0ZWQgY2FyZCB0cmF5XG4gICAgICB0aGlzLmRyYXdTZWF0Q2FyZHMoY3R4LCBzZWF0LCBhbmNob3IsIHN0YXRlLCBpc1dpbm5lcik7XG5cbiAgICAgIC8vIDMuIERvY2tlZCB0b3AgcmliYm9uIChzbW9vdGhseSBhbmltYXRlZCBhY3Rpb24gYmFkZ2Ugb3IgVFVSTiBwaWxsIFx1MjAxNCBuZXZlciBzdGFja2VkISlcbiAgICAgIGlmIChzZWF0Lmxhc3RBY3Rpb24gJiYgc2VhdC5sYXN0QWN0aW9uVGltZXIgPiAwKSB7XG4gICAgICAgIGNvbnN0IGVudGVyVCA9IE1hdGgubWluKDEsIHNlYXQubGFzdEFjdGlvbkFnZSAvIDAuMjQpO1xuICAgICAgICBjb25zdCBleGl0VCA9IE1hdGgubWluKDEsIHNlYXQubGFzdEFjdGlvblRpbWVyIC8gMC4zNik7XG4gICAgICAgIGNvbnN0IGFscGhhID0gZWFzZU91dFF1YWQoZW50ZXJUKSAqIGV4aXRUO1xuICAgICAgICBjb25zdCBzY2FsZSA9XG4gICAgICAgICAgZW50ZXJUIDwgMVxuICAgICAgICAgICAgPyAwLjcyICsgMC4yOCAqIGVhc2VPdXRCYWNrKGVudGVyVClcbiAgICAgICAgICAgIDogMC45NCArIDAuMDYgKiBleGl0VDtcbiAgICAgICAgY29uc3Qgb2Zmc2V0WSA9XG4gICAgICAgICAgZW50ZXJUIDwgMVxuICAgICAgICAgICAgPyAoMSAtIGVhc2VPdXRDdWJpYyhlbnRlclQpKSAqIDZcbiAgICAgICAgICAgIDogLSgxIC0gZXhpdFQpICogNDtcbiAgICAgICAgdGhpcy5kcmF3VG9wUmliYm9uKFxuICAgICAgICAgIGN0eCxcbiAgICAgICAgICBhbmNob3IsXG4gICAgICAgICAgc2VhdC5sYXN0QWN0aW9uLFxuICAgICAgICAgIHRoaXMuZ2V0QWN0aW9uUmliYm9uU3R5bGUoc2VhdC5sYXN0QWN0aW9uKSxcbiAgICAgICAgICBhbHBoYSxcbiAgICAgICAgICBzY2FsZSxcbiAgICAgICAgICBvZmZzZXRZXG4gICAgICAgICk7XG4gICAgICB9IGVsc2UgaWYgKHNlYXQudHVybkdsb3cgPiAwLjAyKSB7XG4gICAgICAgIGNvbnN0IGcgPSBlYXNlT3V0Q3ViaWMoc2VhdC50dXJuR2xvdyk7XG4gICAgICAgIGNvbnN0IGxhYmVsID0gc2VhdC5pc0h1bWFuID8gJ1lPVVIgVFVSTicgOiAnVFVSTic7XG4gICAgICAgIGNvbnN0IHN0eWxlID0gc2VhdC5pc0h1bWFuXG4gICAgICAgICAgPyB7IGJnOiAnI2M4OGMxYScsIGJvcmRlcjogJyNmZmU1ODgnIH1cbiAgICAgICAgICA6IHsgYmc6ICcjMTY2NDQwJywgYm9yZGVyOiAnIzhlZWFiOCcgfTtcbiAgICAgICAgdGhpcy5kcmF3VG9wUmliYm9uKFxuICAgICAgICAgIGN0eCxcbiAgICAgICAgICBhbmNob3IsXG4gICAgICAgICAgbGFiZWwsXG4gICAgICAgICAgc3R5bGUsXG4gICAgICAgICAgZyxcbiAgICAgICAgICAwLjg0ICsgMC4xNiAqIGcsXG4gICAgICAgICAgKDEgLSBnKSAqIDVcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTZWF0UG9kKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNlYXQ6IFBsYXllclNlYXQsXG4gICAgYW5jaG9yOiBTZWF0QW5jaG9yLFxuICAgIHN0YXRlOiBSZW5kZXJTdGF0ZSxcbiAgICBpc0FjdGl2ZVR1cm46IGJvb2xlYW4sXG4gICAgaXNXaW5uZXI6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeyBwb2RYLCBwb2RZLCBwb2RXLCBwb2RILCBsYXlvdXQsIHNwbGl0UG9zLCBhdmF0YXJSIH0gPSBhbmNob3I7XG4gICAgY29uc3QgcHggPSBwb2RYIC0gcG9kVyAqIDAuNTtcbiAgICBjb25zdCBweSA9IHBvZFkgLSBwb2RIICogMC41O1xuICAgIGNvbnN0IGdsb3cgPSBpc1dpbm5lciA/IDEgOiBlYXNlT3V0UXVhZChzZWF0LnR1cm5HbG93KTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgaWYgKHNlYXQuZm9sZEZhZGUgPiAwLjAxKSB7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxIC0gc2VhdC5mb2xkRmFkZSAqIDAuNTtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGhseSBhbmltYXRlZCBhY3RpdmUgdHVybiBvciB3aW5uZXIgc29mdCBnb2xkIGhhbG9cbiAgICBpZiAoZ2xvdyA+IDAuMDEpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgTWF0aC5zaW4oc3RhdGUuZWxhcHNlZCAqIDQuMikgKiAwLjMyO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIHRoaXMucm91bmRSZWN0UGF0aChjdHgsIHB4IC0gMywgcHkgLSAzLCBwb2RXICsgNiwgcG9kSCArIDYsIDE2KTtcbiAgICAgIGNvbnN0IGhhbG9BbHBoYSA9IGlzV2lubmVyXG4gICAgICAgID8gMC44NSArIHB1bHNlICogMC4xNVxuICAgICAgICA6ICgwLjQ4ICsgcHVsc2UgKiAwLjM4KSAqIGdsb3c7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1dpbm5lclxuICAgICAgICA/IGByZ2JhKDI1NSwgMjI2LCAxMTQsICR7aGFsb0FscGhhLnRvRml4ZWQoMyl9KWBcbiAgICAgICAgOiBgcmdiYSgyNDgsIDIxMiwgOTgsICR7aGFsb0FscGhhLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNXaW5uZXIgPyAzIDogMi41O1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gYHJnYmEoMjQ4LCAyMDYsIDkyLCAkeygwLjYyICogZ2xvdykudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTIgKiBnbG93O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBNYWluIHNlbGYtY29udGFpbmVkIHBvZCBzdXJmYWNlIChtYXR0ZSBkZWVwIGVtZXJhbGQtc2xhdGUpXG4gICAgdGhpcy5yb3VuZFJlY3RQYXRoKGN0eCwgcHgsIHB5LCBwb2RXLCBwb2RILCAxNCk7XG4gICAgY29uc3QgYmdHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHB4LCBweSwgcHgsIHB5ICsgcG9kSCk7XG4gICAgaWYgKGlzV2lubmVyKSB7XG4gICAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI0LCA3MiwgNDYsIDAuOTQpJyk7XG4gICAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEwLCAzNCwgMjIsIDAuOTYpJyk7XG4gICAgfSBlbHNlIGlmIChnbG93ID4gMC4wNSkge1xuICAgICAgY29uc3QgcjAgPSBNYXRoLnJvdW5kKDcgKyA3ICogZ2xvdyk7XG4gICAgICBjb25zdCBnMCA9IE1hdGgucm91bmQoMjggKyAxOCAqIGdsb3cpO1xuICAgICAgY29uc3QgYjAgPSBNYXRoLnJvdW5kKDE5ICsgMTIgKiBnbG93KTtcbiAgICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoJHtyMH0sICR7ZzB9LCAke2IwfSwgJHsoMC44NiArIDAuMDggKiBnbG93KS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMSwgYHJnYmEoNiwgJHtNYXRoLnJvdW5kKDIwICsgNiAqIGdsb3cpfSwgJHtNYXRoLnJvdW5kKDE0ICsgMyAqIGdsb3cpfSwgJHsoMC45ICsgMC4wNiAqIGdsb3cpLnRvRml4ZWQoMyl9KWApO1xuICAgIH0gZWxzZSB7XG4gICAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDcsIDI4LCAxOSwgMC44NiknKTtcbiAgICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNSwgMjAsIDE0LCAwLjkpJyk7XG4gICAgfVxuICAgIGN0eC5maWxsU3R5bGUgPSBiZ0dyYWQ7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFN1YnRsZSByZWNlc3NlZCBjYXJkIHRyYXkgYmFja2dyb3VuZCBpbnNpZGUgdGhlIHBvZFxuICAgIGN0eC5zYXZlKCk7XG4gICAgdGhpcy5yb3VuZFJlY3RQYXRoKGN0eCwgcHgsIHB5LCBwb2RXLCBwb2RILCAxNCk7XG4gICAgY3R4LmNsaXAoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMywgMTQsIDksIDAuMzYpJztcbiAgICBjb25zdCBzdGF0dXNIID0gYW5jaG9yLnN0YXR1c0ggPz8gMDtcbiAgICBpZiAobGF5b3V0ID09PSAnc2lkZS12ZXJ0aWNhbCcpIHtcbiAgICAgIGN0eC5maWxsUmVjdChweCwgcHkgKyBzcGxpdFBvcywgcG9kVywgTWF0aC5tYXgoMCwgcG9kSCAtIHNwbGl0UG9zIC0gc3RhdHVzSCkpO1xuICAgIH0gZWxzZSBpZiAobGF5b3V0ID09PSAndmVydGljYWwnKSB7XG4gICAgICBjdHguZmlsbFJlY3QocHgsIHB5ICsgc3BsaXRQb3MsIHBvZFcsIHBvZEggLSBzcGxpdFBvcyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsUmVjdChweCArIHNwbGl0UG9zLCBweSwgcG9kVyAtIHNwbGl0UG9zLCBwb2RIKTtcbiAgICB9XG4gICAgLy8gSGFpcmxpbmUgZGl2aWRlcihzKSBzZXBhcmF0aW5nIGluZm8sIGNhcmQgdHJheSwgYW5kIHN0YXR1c1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIyMCwgMTg2LCAxMDIsIDAuMTgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgaWYgKGxheW91dCA9PT0gJ3NpZGUtdmVydGljYWwnKSB7XG4gICAgICBjdHgubW92ZVRvKHB4ICsgOCwgcHkgKyBzcGxpdFBvcyArIDAuNSk7XG4gICAgICBjdHgubGluZVRvKHB4ICsgcG9kVyAtIDgsIHB5ICsgc3BsaXRQb3MgKyAwLjUpO1xuICAgICAgaWYgKHN0YXR1c0ggPiAwKSB7XG4gICAgICAgIGNvbnN0IGJvdERpdlkgPSBweSArIHBvZEggLSBzdGF0dXNIICsgMC41O1xuICAgICAgICBjdHgubW92ZVRvKHB4ICsgOCwgYm90RGl2WSk7XG4gICAgICAgIGN0eC5saW5lVG8ocHggKyBwb2RXIC0gOCwgYm90RGl2WSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChsYXlvdXQgPT09ICd2ZXJ0aWNhbCcpIHtcbiAgICAgIGN0eC5tb3ZlVG8ocHggKyA4LCBweSArIHNwbGl0UG9zICsgMC41KTtcbiAgICAgIGN0eC5saW5lVG8ocHggKyBwb2RXIC0gOCwgcHkgKyBzcGxpdFBvcyArIDAuNSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5tb3ZlVG8ocHggKyBzcGxpdFBvcyArIDAuNSwgcHkgKyA4KTtcbiAgICAgIGN0eC5saW5lVG8ocHggKyBzcGxpdFBvcyArIDAuNSwgcHkgKyBwb2RIIC0gOCk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gT3V0ZXIgcG9kIGJvcmRlciBzbW9vdGhseSB0cmFuc2l0aW9uaW5nIHRvIGdvbGQgd2hlbiBhY3RpdmVcbiAgICB0aGlzLnJvdW5kUmVjdFBhdGgoY3R4LCBweCwgcHksIHBvZFcsIHBvZEgsIDE0KTtcbiAgICBjdHgubGluZVdpZHRoID0gMS4xICsgMC43NSAqIGdsb3c7XG4gICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgIGdsb3cgPiAwLjA1XG4gICAgICAgID8gYHJnYmEoJHtNYXRoLnJvdW5kKDIwOCArIDM4ICogZ2xvdyl9LCAke01hdGgucm91bmQoMTc0ICsgMzcgKiBnbG93KX0sICR7TWF0aC5yb3VuZCg5NiArIDEwICogZ2xvdyl9LCAkeygwLjM2ICsgMC42NCAqIGdsb3cpLnRvRml4ZWQoMyl9KWBcbiAgICAgICAgOiAncmdiYSgyMDgsIDE3NCwgOTYsIDAuMzYpJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBBbmltYXRlZCB0dXJuIHRpbWVyIGJhciBhbG9uZyB0aGUgYm90dG9tIGVkZ2Ugb2YgdGhlIGFjdGl2ZSBwb2RcbiAgICBpZiAoc2VhdC50dXJuR2xvdyA+IDAuMDUgJiYgKGlzQWN0aXZlVHVybiB8fCBzdGF0ZS50dXJuUHJvZ3Jlc3MgPj0gMCkpIHtcbiAgICAgIGNvbnN0IGJhclBhZCA9IDEyO1xuICAgICAgY29uc3QgYmFyVyA9IHBvZFcgLSBiYXJQYWQgKiAyO1xuICAgICAgY29uc3QgZmlsbEZyYWMgPVxuICAgICAgICBzdGF0ZS50dXJuUHJvZ3Jlc3MgPj0gMFxuICAgICAgICAgID8gTWF0aC5tYXgoMC4wNSwgMSAtIHN0YXRlLnR1cm5Qcm9ncmVzcylcbiAgICAgICAgICA6IDAuNDUgKyAwLjU1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHN0YXRlLmVsYXBzZWQgKiAzLjQpKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgKj0gZWFzZU91dFF1YWQoc2VhdC50dXJuR2xvdyk7XG4gICAgICB0aGlzLnJvdW5kUmVjdFBhdGgoY3R4LCBweCArIGJhclBhZCwgcHkgKyBwb2RIIC0gNCwgYmFyVyAqIGZpbGxGcmFjLCAyLjUsIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjhkMzZhJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIC0tLSBQbGF5ZXIgSW5mbyBTZWN0aW9uIC0tLVxuICAgIGNvbnN0IGluZm9Cb3hYID0gcHg7XG4gICAgY29uc3QgaW5mb0JveFkgPSBweTtcbiAgICBjb25zdCBpbmZvQm94VyA9IGxheW91dCA9PT0gJ2hvcml6b250YWwnID8gc3BsaXRQb3MgOiBwb2RXO1xuICAgIGNvbnN0IGluZm9Cb3hIID0gbGF5b3V0ID09PSAnaG9yaXpvbnRhbCcgPyBwb2RIIDogc3BsaXRQb3M7XG5cbiAgICBpZiAoc2VhdC5pc0h1bWFuKSB7XG4gICAgICB0aGlzLmRyYXdIdW1hblBvZEluZm8oY3R4LCBzZWF0LCBzdGF0ZSwgaW5mb0JveFgsIGluZm9Cb3hZLCBpbmZvQm94VywgaW5mb0JveEgsIGF2YXRhclIsIGlzQWN0aXZlVHVybiwgaXNXaW5uZXIpO1xuICAgIH0gZWxzZSBpZiAobGF5b3V0ID09PSAnc2lkZS12ZXJ0aWNhbCcpIHtcbiAgICAgIHRoaXMuZHJhd1NpZGVWZXJ0aWNhbFBvZEluZm8oXG4gICAgICAgIGN0eCxcbiAgICAgICAgc2VhdCxcbiAgICAgICAgc3RhdGUsXG4gICAgICAgIHB4LFxuICAgICAgICBweSxcbiAgICAgICAgcG9kVyxcbiAgICAgICAgcG9kSCxcbiAgICAgICAgc3BsaXRQb3MsXG4gICAgICAgIHN0YXR1c0gsXG4gICAgICAgIGF2YXRhclIsXG4gICAgICAgIGlzQWN0aXZlVHVybixcbiAgICAgICAgaXNXaW5uZXJcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZHJhd0FJUG9kSW5mbyhjdHgsIHNlYXQsIHN0YXRlLCBpbmZvQm94WCwgaW5mb0JveFksIGluZm9Cb3hXLCBpbmZvQm94SCwgYXZhdGFyUiwgaXNBY3RpdmVUdXJuLCBpc1dpbm5lcik7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NpZGVWZXJ0aWNhbFBvZEluZm8oXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2VhdDogUGxheWVyU2VhdCxcbiAgICBzdGF0ZTogUmVuZGVyU3RhdGUsXG4gICAgcHg6IG51bWJlcixcbiAgICBweTogbnVtYmVyLFxuICAgIHBvZFc6IG51bWJlcixcbiAgICBwb2RIOiBudW1iZXIsXG4gICAgaW5mb0g6IG51bWJlcixcbiAgICBzdGF0dXNIOiBudW1iZXIsXG4gICAgYXZhdGFyUjogbnVtYmVyLFxuICAgIGlzQWN0aXZlVHVybjogYm9vbGVhbixcbiAgICBpc1dpbm5lcjogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHB4ICsgcG9kVyAqIDAuNTtcbiAgICBjb25zdCB1bHRyYUNvbXBhY3QgPSBpbmZvSCA8IDY0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBwb2RXIDwgMTIwIHx8IGluZm9IIDwgNzY7XG5cbiAgICAvLyAxLiBUb3A6IENlbnRlcmVkIEF2YXRhciBQaWN0dXJlICh3aXRoIGNsZWFyYW5jZSBiZWxvdyB0b3AgYWN0aW9uIHJpYmJvbilcbiAgICBjb25zdCB0b3BQYWQgPSB1bHRyYUNvbXBhY3QgPyA2IDogY29tcGFjdCA/IDkgOiAxMjtcbiAgICBjb25zdCBhdlkgPSBweSArIHRvcFBhZCArIGF2YXRhclI7XG4gICAgdGhpcy5kcmF3QXZhdGFyTWVkYWxsaW9uKGN0eCwgc2VhdCwgc3RhdGUsIGN4LCBhdlksIGF2YXRhclIsIGlzQWN0aXZlVHVybiwgaXNXaW5uZXIpO1xuXG4gICAgLy8gMi4gQmVsb3cgQXZhdGFyOiBQbGF5ZXIgTmFtZVxuICAgIGNvbnN0IGFmdGVyQXZZID0gYXZZICsgYXZhdGFyUjtcbiAgICBjb25zdCByZW1haW5JbmZvSCA9IE1hdGgubWF4KDIyLCBweSArIGluZm9IIC0gYWZ0ZXJBdlkpO1xuICAgIGNvbnN0IG5hbWVZID0gYWZ0ZXJBdlkgKyByZW1haW5JbmZvSCAqIDAuMzQ7XG4gICAgY29uc3QgY2hpcHNZID0gYWZ0ZXJBdlkgKyByZW1haW5JbmZvSCAqIDAuNzc7XG5cbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBpc0FjdGl2ZVR1cm4gPyAnI2ZmZmZmZicgOiAnI2Y0ZWZlMic7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7dWx0cmFDb21wYWN0ID8gMTEuNSA6IGNvbXBhY3QgPyAxMi41IDogMTR9cHggJHtVSV9GT05UfWA7XG4gICAgY3R4LmZpbGxUZXh0KHNlYXQubmFtZSwgY3gsIG5hbWVZLCBwb2RXIC0gMTIpO1xuXG4gICAgLy8gMy4gQmVsb3cgTmFtZTogUm9sbGluZyBHb2xkIENoaXAgQ291bnRcbiAgICBjb25zdCBzaG93bkNoaXBzID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChzZWF0LmRpc3BsYXlDaGlwcykpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZDY2Yic7XG4gICAgY3R4LmZvbnQgPSBgODAwICR7dWx0cmFDb21wYWN0ID8gMTEuNSA6IGNvbXBhY3QgPyAxMi41IDogMTR9cHggJHtVSV9GT05UfWA7XG4gICAgY3R4LmZpbGxUZXh0KHNob3duQ2hpcHMudG9Mb2NhbGVTdHJpbmcoKSwgY3gsIGNoaXBzWSwgcG9kVyAtIDEyKTtcblxuICAgIC8vIDQuIEJvdHRvbSAoYmVsb3cgdGhlIDMtY2FyZCB0cmF5KTogU3RhdHVzIEJhZGdlIChvciBSZXZlYWxlZCBIYW5kIFJhbmsgYXQgU2hvd2Rvd24pXG4gICAgaWYgKHN0YXR1c0ggPiAwKSB7XG4gICAgICBjb25zdCBzdGF0dXNDZW50ZXJZID0gcHkgKyBwb2RIIC0gc3RhdHVzSCAqIDAuNTtcbiAgICAgIGNvbnN0IHNob3dIYW5kUmFuayA9XG4gICAgICAgIChzdGF0ZS5waGFzZSA9PT0gJ3Nob3dkb3duJyB8fCBzdGF0ZS5waGFzZSA9PT0gJ3JvdW5kX292ZXInKSAmJlxuICAgICAgICAhc2VhdC5pc0ZvbGRlZCAmJlxuICAgICAgICAhc2VhdC5pc091dCAmJlxuICAgICAgICAhc3RhdGUuc2hvd2Rvd24/LndvbkJ5Rm9sZCAmJlxuICAgICAgICBzZWF0LmNhcmRzLmxlbmd0aCA9PT0gMyAmJlxuICAgICAgICBzZWF0LmNhcmRGbGlwWzFdID49IDAuNTU7XG5cbiAgICAgIGxldCBsYWJlbDogc3RyaW5nO1xuICAgICAgbGV0IGJnOiBzdHJpbmc7XG4gICAgICBsZXQgYm9yZGVyOiBzdHJpbmc7XG4gICAgICBpZiAoc2hvd0hhbmRSYW5rKSB7XG4gICAgICAgIGNvbnN0IGV2ID0gZXZhbHVhdGVIYW5kKHNlYXQuY2FyZHMpO1xuICAgICAgICBsYWJlbCA9IGV2LmNhdGVnb3J5TmFtZS50b1VwcGVyQ2FzZSgpO1xuICAgICAgICBiZyA9IGlzV2lubmVyID8gJyNhODc0MTQnIDogJyMxMzQ2MmYnO1xuICAgICAgICBib3JkZXIgPSBpc1dpbm5lciA/ICcjZmZlNTg4JyA6ICcjN2FkYmE4JztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5nZXRTZWF0QmFkZ2VTdHlsZShzZWF0LCBpc1dpbm5lcik7XG4gICAgICAgIGxhYmVsID0gYmFkZ2UubGFiZWw7XG4gICAgICAgIGJnID0gYmFkZ2UuYmc7XG4gICAgICAgIGJvcmRlciA9IGJhZGdlLmJvcmRlcjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgYmFkZ2VGb250UHggPSBjb21wYWN0ID8gOS41IDogMTAuNTtcbiAgICAgIGN0eC5mb250ID0gYDgwMCAke2JhZGdlRm9udFB4fXB4ICR7VUlfRk9OVH1gO1xuICAgICAgY29uc3QgYmFkZ2VXID0gTWF0aC5taW4ocG9kVyAtIDEyLCBNYXRoLm1heCg1MCwgTWF0aC5jZWlsKGN0eC5tZWFzdXJlVGV4dChsYWJlbCkud2lkdGgpICsgMTQpKTtcbiAgICAgIGNvbnN0IGJhZGdlSCA9IGNvbXBhY3QgPyAxNyA6IDE5O1xuICAgICAgY29uc3QgYmFkZ2VYID0gY3ggLSBiYWRnZVcgKiAwLjU7XG4gICAgICBjb25zdCBiYWRnZVkgPSBzdGF0dXNDZW50ZXJZIC0gYmFkZ2VIICogMC41O1xuXG4gICAgICB0aGlzLnJvdW5kUmVjdFBhdGgoY3R4LCBiYWRnZVgsIGJhZGdlWSwgYmFkZ2VXLCBiYWRnZUgsIDYpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGJnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYm9yZGVyO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsLCBjeCwgc3RhdHVzQ2VudGVyWSArIDAuNSwgYmFkZ2VXIC0gNik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QUlQb2RJbmZvKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNlYXQ6IFBsYXllclNlYXQsXG4gICAgc3RhdGU6IFJlbmRlclN0YXRlLFxuICAgIGJ4OiBudW1iZXIsXG4gICAgYnk6IG51bWJlcixcbiAgICBidzogbnVtYmVyLFxuICAgIGJoOiBudW1iZXIsXG4gICAgYXZhdGFyUjogbnVtYmVyLFxuICAgIGlzQWN0aXZlVHVybjogYm9vbGVhbixcbiAgICBpc1dpbm5lcjogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwYWRYID0gODtcbiAgICBjb25zdCBhdlggPSBieCArIHBhZFggKyBhdmF0YXJSO1xuICAgIGNvbnN0IGF2WSA9IGJ5ICsgYmggKiAwLjU7XG4gICAgdGhpcy5kcmF3QXZhdGFyTWVkYWxsaW9uKGN0eCwgc2VhdCwgc3RhdGUsIGF2WCwgYXZZLCBhdmF0YXJSLCBpc0FjdGl2ZVR1cm4sIGlzV2lubmVyKTtcblxuICAgIGNvbnN0IHRleHRMZWZ0ID0gYXZYICsgYXZhdGFyUiArIDc7XG4gICAgY29uc3QgdGV4dFJpZ2h0ID0gYnggKyBidyAtIDg7XG4gICAgY29uc3QgdGV4dFcgPSBNYXRoLm1heCg0OCwgdGV4dFJpZ2h0IC0gdGV4dExlZnQpO1xuICAgIGNvbnN0IGNvbXBhY3RUZXh0ID0gYncgPCAxODA7XG5cbiAgICAvLyBSb3cgMTogTmFtZVxuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBpc0FjdGl2ZVR1cm4gPyAnI2ZmZmZmZicgOiAnI2Y0ZWZlMic7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdFRleHQgPyAxMy41IDogMTV9cHggJHtVSV9GT05UfWA7XG4gICAgY3R4LmZpbGxUZXh0KHNlYXQubmFtZSwgdGV4dExlZnQsIGJ5ICsgYmggKiAwLjMyLCB0ZXh0Vyk7XG5cbiAgICAvLyBSb3cgMjogQ2hpcHMgKGxlZnQpICsgU3RhdHVzIEJhZGdlIChyaWdodClcbiAgICBjb25zdCByb3cyWSA9IGJ5ICsgYmggKiAwLjc7XG4gICAgY29uc3QgYmFkZ2UgPSB0aGlzLmdldFNlYXRCYWRnZVN0eWxlKHNlYXQsIGlzV2lubmVyKTtcbiAgICBjb25zdCBiYWRnZUZvbnRQeCA9IGNvbXBhY3RUZXh0ID8gOS41IDogMTAuNTtcbiAgICBjdHguZm9udCA9IGA4MDAgJHtiYWRnZUZvbnRQeH1weCAke1VJX0ZPTlR9YDtcbiAgICBjb25zdCBiYWRnZVcgPSBNYXRoLm1pbih0ZXh0VyAqIDAuNTIsIE1hdGguY2VpbChjdHgubWVhc3VyZVRleHQoYmFkZ2UubGFiZWwpLndpZHRoKSArIDkpO1xuICAgIGNvbnN0IGJhZGdlSCA9IGNvbXBhY3RUZXh0ID8gMTYgOiAxODtcbiAgICBjb25zdCBiYWRnZVggPSB0ZXh0UmlnaHQgLSBiYWRnZVc7XG4gICAgY29uc3QgYmFkZ2VZID0gcm93MlkgLSBiYWRnZUggKiAwLjU7XG5cbiAgICB0aGlzLnJvdW5kUmVjdFBhdGgoY3R4LCBiYWRnZVgsIGJhZGdlWSwgYmFkZ2VXLCBiYWRnZUgsIDUpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiYWRnZS5iZztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGJhZGdlLmJvcmRlcjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoYmFkZ2UubGFiZWwsIGJhZGdlWCArIGJhZGdlVyAqIDAuNSwgYmFkZ2VZICsgYmFkZ2VIICogMC41ICsgMC41LCBiYWRnZVcgLSA0KTtcblxuICAgIC8vIFNtb290aGx5IGludGVycG9sYXRlZCBjaGlwIGNvdW50IHN0cmljdGx5IGxlZnQgb2YgYmFkZ2VcbiAgICBjb25zdCBtYXhDaGlwVyA9IE1hdGgubWF4KDI4LCBiYWRnZVggLSB0ZXh0TGVmdCAtIDUpO1xuICAgIGNvbnN0IHNob3duQ2hpcHMgPSBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHNlYXQuZGlzcGxheUNoaXBzKSk7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQ2NmInO1xuICAgIGN0eC5mb250ID0gYDgwMCAke2NvbXBhY3RUZXh0ID8gMTMgOiAxNC41fXB4ICR7VUlfRk9OVH1gO1xuICAgIGN0eC5maWxsVGV4dChgJHtzaG93bkNoaXBzLnRvTG9jYWxlU3RyaW5nKCl9YCwgdGV4dExlZnQsIHJvdzJZICsgMC41LCBtYXhDaGlwVyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdIdW1hblBvZEluZm8oXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2VhdDogUGxheWVyU2VhdCxcbiAgICBzdGF0ZTogUmVuZGVyU3RhdGUsXG4gICAgYng6IG51bWJlcixcbiAgICBieTogbnVtYmVyLFxuICAgIGJ3OiBudW1iZXIsXG4gICAgYmg6IG51bWJlcixcbiAgICBhdmF0YXJSOiBudW1iZXIsXG4gICAgaXNBY3RpdmVUdXJuOiBib29sZWFuLFxuICAgIGlzV2lubmVyOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBiaCA8IDk2IHx8IGJ3IDwgMTY4O1xuICAgIGNvbnN0IHBhZFggPSBjb21wYWN0ID8gOCA6IDEyO1xuICAgIGNvbnN0IHRvcFNlY3Rpb25IID0gYmggKiAwLjYyO1xuICAgIGNvbnN0IGF2WCA9IGJ4ICsgcGFkWCArIGF2YXRhclI7XG4gICAgY29uc3QgYXZZID0gYnkgKyB0b3BTZWN0aW9uSCAqIDAuNTQ7XG5cbiAgICB0aGlzLmRyYXdBdmF0YXJNZWRhbGxpb24oY3R4LCBzZWF0LCBzdGF0ZSwgYXZYLCBhdlksIGF2YXRhclIsIGlzQWN0aXZlVHVybiwgaXNXaW5uZXIpO1xuXG4gICAgY29uc3QgdGV4dExlZnQgPSBhdlggKyBhdmF0YXJSICsgODtcbiAgICBjb25zdCB0ZXh0UmlnaHQgPSBieCArIGJ3IC0gODtcbiAgICBjb25zdCB0ZXh0VyA9IE1hdGgubWF4KDUyLCB0ZXh0UmlnaHQgLSB0ZXh0TGVmdCk7XG5cbiAgICAvLyBUb3AtcmlnaHQ6IFwiWW91XCIgKyBTdGF0dXMgQmFkZ2Ugb24gc2FtZSBjbGVhbiByb3dcbiAgICBjb25zdCByb3cxWSA9IGJ5ICsgdG9wU2VjdGlvbkggKiAwLjM0O1xuICAgIGNvbnN0IGJhZGdlID0gdGhpcy5nZXRTZWF0QmFkZ2VTdHlsZShzZWF0LCBpc1dpbm5lcik7XG4gICAgY3R4LmZvbnQgPSBgODAwICR7Y29tcGFjdCA/IDEwIDogMTAuNX1weCAke1VJX0ZPTlR9YDtcbiAgICBjb25zdCBiYWRnZVcgPSBNYXRoLm1pbih0ZXh0VyAqIDAuNTIsIE1hdGguY2VpbChjdHgubWVhc3VyZVRleHQoYmFkZ2UubGFiZWwpLndpZHRoKSArIDEwKTtcbiAgICBjb25zdCBiYWRnZUggPSBjb21wYWN0ID8gMTcgOiAxOTtcbiAgICBjb25zdCBiYWRnZVggPSB0ZXh0UmlnaHQgLSBiYWRnZVc7XG4gICAgY29uc3QgYmFkZ2VZID0gcm93MVkgLSBiYWRnZUggKiAwLjU7XG5cbiAgICB0aGlzLnJvdW5kUmVjdFBhdGgoY3R4LCBiYWRnZVgsIGJhZGdlWSwgYmFkZ2VXLCBiYWRnZUgsIDUpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiYWRnZS5iZztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGJhZGdlLmJvcmRlcjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGJhZGdlLmxhYmVsLCBiYWRnZVggKyBiYWRnZVcgKiAwLjUsIGJhZGdlWSArIGJhZGdlSCAqIDAuNSArIDAuNSwgYmFkZ2VXIC0gNCk7XG5cbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDE0LjUgOiAxNn1weCAke1VJX0ZPTlR9YDtcbiAgICBjdHguZmlsbFRleHQoJ1lvdScsIHRleHRMZWZ0LCByb3cxWSArIDAuNSwgTWF0aC5tYXgoMjgsIGJhZGdlWCAtIHRleHRMZWZ0IC0gNCkpO1xuXG4gICAgLy8gUm93IDI6IFNtb290aGx5IHJvbGxpbmcgR29sZCBDaGlwc1xuICAgIGNvbnN0IHJvdzJZID0gYnkgKyB0b3BTZWN0aW9uSCAqIDAuNzQ7XG4gICAgY29uc3Qgc2hvd25DaGlwcyA9IE1hdGgubWF4KDAsIE1hdGgucm91bmQoc2VhdC5kaXNwbGF5Q2hpcHMpKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQ2NmInO1xuICAgIGN0eC5mb250ID0gYDgwMCAke2NvbXBhY3QgPyAxNSA6IDE3fXB4ICR7VUlfRk9OVH1gO1xuICAgIGN0eC5maWxsVGV4dChgJHtzaG93bkNoaXBzLnRvTG9jYWxlU3RyaW5nKCl9YCwgdGV4dExlZnQsIHJvdzJZICsgMC41LCB0ZXh0Vyk7XG5cbiAgICAvLyBCb3R0b20gU3RyaXAgaW5zaWRlIEh1bWFuIEluZm86IEhhbmQgZXZhbHVhdGlvbiBvciBCbGluZCByYXRlXG4gICAgY29uc3QgaGFuZEV2YWwgPVxuICAgICAgc2VhdC5jYXJkcy5sZW5ndGggPT09IDMgJiYgKHNlYXQuaXNTZWVuIHx8IHN0YXRlLnBoYXNlID09PSAncm91bmRfb3ZlcicpXG4gICAgICAgID8gZXZhbHVhdGVIYW5kKHNlYXQuY2FyZHMpXG4gICAgICAgIDogbnVsbDtcbiAgICBjb25zdCBzdWJUZXh0ID0gc2VhdC5pc0ZvbGRlZFxuICAgICAgPyAnRm9sZGVkIHRoaXMgcm91bmQnXG4gICAgICA6IGhhbmRFdmFsXG4gICAgICAgID8gaGFuZEV2YWwuZGV0YWlsTGFiZWxcbiAgICAgICAgOiAnQmxpbmQgXHUyMDIyIFx1MDBCRFx1MDBENyBiZXQnO1xuICAgIGNvbnN0IHBpbGxZID0gYnkgKyBiaCAtIChjb21wYWN0ID8gMTYgOiAyMCk7XG4gICAgY29uc3QgcGlsbEggPSBjb21wYWN0ID8gMjAgOiAyMztcbiAgICBjb25zdCBwaWxsVyA9IGJ3IC0gcGFkWCAqIDI7XG5cbiAgICB0aGlzLnJvdW5kUmVjdFBhdGgoY3R4LCBieCArIHBhZFgsIHBpbGxZIC0gcGlsbEggKiAwLjUsIHBpbGxXLCBwaWxsSCwgNyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGhhbmRFdmFsID8gJ3JnYmEoMTgsIDc0LCA0OCwgMC43MiknIDogJ3JnYmEoMTIsIDM4LCAyNiwgMC43MiknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaGFuZEV2YWwgPyAncmdiYSgxMTYsIDIzMiwgMTc0LCAwLjQyKScgOiAncmdiYSgyMTgsIDE4MCwgOTYsIDAuMjgpJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzZWF0LmlzRm9sZGVkID8gJyNlOGEyYTgnIDogaGFuZEV2YWwgPyAnI2FlZjhkMicgOiAnI2YyZDk5NCc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDExLjUgOiAxMi41fXB4ICR7VUlfRk9OVH1gO1xuICAgIGN0eC5maWxsVGV4dChzdWJUZXh0LCBieCArIGJ3ICogMC41LCBwaWxsWSArIDAuNSwgcGlsbFcgLSAxMik7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBdmF0YXJNZWRhbGxpb24oXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2VhdDogUGxheWVyU2VhdCxcbiAgICBzdGF0ZTogUmVuZGVyU3RhdGUsXG4gICAgYXZYOiBudW1iZXIsXG4gICAgYXZZOiBudW1iZXIsXG4gICAgYXZhdGFyUjogbnVtYmVyLFxuICAgIGlzQWN0aXZlVHVybjogYm9vbGVhbixcbiAgICBpc1dpbm5lcjogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGF2WCwgYXZZLCBhdmF0YXJSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzEyMjIxOSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgaWYgKHNlYXQuYXZhdGFySW5kZXggPT09IDQgJiYgdGhpcy5hc3NldHMuYXZhdGFyRXh0cmEpIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYXNzZXRzLmF2YXRhckV4dHJhO1xuICAgICAgY29uc3QgcGFkID0gTWF0aC5yb3VuZChpbWcud2lkdGggKiAwLjA0KTtcbiAgICAgIGN0eC5kcmF3SW1hZ2UoXG4gICAgICAgIGltZyxcbiAgICAgICAgcGFkLFxuICAgICAgICBwYWQsXG4gICAgICAgIGltZy53aWR0aCAtIHBhZCAqIDIsXG4gICAgICAgIGltZy5oZWlnaHQgLSBwYWQgKiAyLFxuICAgICAgICBhdlggLSBhdmF0YXJSLFxuICAgICAgICBhdlkgLSBhdmF0YXJSLFxuICAgICAgICBhdmF0YXJSICogMixcbiAgICAgICAgYXZhdGFyUiAqIDJcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFzc2V0cy5hdmF0YXJzKSB7XG4gICAgICBjb25zdCBjZWxsVyA9IHRoaXMuYXNzZXRzLmF2YXRhcnMud2lkdGggLyA0O1xuICAgICAgY29uc3QgY2VsbEggPSB0aGlzLmFzc2V0cy5hdmF0YXJzLmhlaWdodDtcbiAgICAgIGNvbnN0IHBhZCA9IDQ7XG4gICAgICBjdHguZHJhd0ltYWdlKFxuICAgICAgICB0aGlzLmFzc2V0cy5hdmF0YXJzLFxuICAgICAgICBzZWF0LmF2YXRhckluZGV4ICogY2VsbFcgKyBwYWQsXG4gICAgICAgIHBhZCxcbiAgICAgICAgY2VsbFcgLSBwYWQgKiAyLFxuICAgICAgICBjZWxsSCAtIHBhZCAqIDIsXG4gICAgICAgIGF2WCAtIGF2YXRhclIsXG4gICAgICAgIGF2WSAtIGF2YXRhclIsXG4gICAgICAgIGF2YXRhclIgKiAyLFxuICAgICAgICBhdmF0YXJSICogMlxuICAgICAgKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGF2WCwgYXZZLCBhdmF0YXJSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGlzQWN0aXZlVHVybiB8fCBpc1dpbm5lciA/IDIgOiAxLjM7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNBY3RpdmVUdXJuIHx8IGlzV2lubmVyID8gJyNmOGQzNmEnIDogJyNiNzhlNDYnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIERlYWxlciBidXR0b24gKFwiRFwiKSB0dWNrZWQgY2xlYW5seSBvbiB0b3AtbGVmdCByaW0gb2YgYXZhdGFyXG4gICAgaWYgKHN0YXRlLmRlYWxlclNlYXQgPT09IHNlYXQuaW5kZXgpIHtcbiAgICAgIGNvbnN0IGR4ID0gYXZYIC0gYXZhdGFyUiAqIDAuNzI7XG4gICAgICBjb25zdCBkeSA9IGF2WSAtIGF2YXRhclIgKiAwLjcyO1xuICAgICAgY29uc3QgZHIgPSBNYXRoLm1heCg4LCBNYXRoLnJvdW5kKGF2YXRhclIgKiAwLjQ4KSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGR4LCBkeSwgZHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4ZTZiNSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI0NzE1JztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzI0MTYwOCc7XG4gICAgICBjdHguZm9udCA9IGA4MDAgJHtNYXRoLm1heCg5LjUsIGRyKX1weCAke1VJX0ZPTlR9YDtcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dCgnRCcsIGR4LCBkeSArIDAuNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRTZWF0QmFkZ2VTdHlsZShcbiAgICBzZWF0OiBQbGF5ZXJTZWF0LFxuICAgIGlzV2lubmVyOiBib29sZWFuXG4gICk6IHsgbGFiZWw6IHN0cmluZzsgYmc6IHN0cmluZzsgYm9yZGVyOiBzdHJpbmcgfSB7XG4gICAgaWYgKHNlYXQuaXNPdXQpIHtcbiAgICAgIHJldHVybiB7IGxhYmVsOiAnT1VUJywgYmc6ICcjMmIyNTI1JywgYm9yZGVyOiAnIzhlODA4MCcgfTtcbiAgICB9XG4gICAgaWYgKHNlYXQuaXNGb2xkZWQpIHtcbiAgICAgIHJldHVybiB7IGxhYmVsOiAnRk9MRCcsIGJnOiAnIzY4MWUyNScsIGJvcmRlcjogJyNlMzdlODYnIH07XG4gICAgfVxuICAgIGlmIChpc1dpbm5lcikge1xuICAgICAgcmV0dXJuIHsgbGFiZWw6ICdXSU4nLCBiZzogJyNhODc0MTQnLCBib3JkZXI6ICcjZmZlNTg4JyB9O1xuICAgIH1cbiAgICBpZiAoc2VhdC5pc0FsbEluKSB7XG4gICAgICByZXR1cm4geyBsYWJlbDogJ0FMTC1JTicsIGJnOiAnIzhhMjM1ZCcsIGJvcmRlcjogJyNmOGEyZDInIH07XG4gICAgfVxuICAgIGlmIChzZWF0LmlzU2Vlbikge1xuICAgICAgcmV0dXJuIHsgbGFiZWw6ICdTRUVOJywgYmc6ICcjMTQ2NjQyJywgYm9yZGVyOiAnIzc1ZThiMCcgfTtcbiAgICB9XG4gICAgcmV0dXJuIHsgbGFiZWw6ICdCTElORCcsIGJnOiAnIzkyNWQxMicsIGJvcmRlcjogJyNmN2NmNmEnIH07XG4gIH1cblxuICBwcml2YXRlIGdldEFjdGlvblJpYmJvblN0eWxlKHRleHQ6IHN0cmluZyk6IHsgYmc6IHN0cmluZzsgYm9yZGVyOiBzdHJpbmcgfSB7XG4gICAgaWYgKHRleHQuaW5jbHVkZXMoJ0ZPTEQnKSB8fCB0ZXh0LmluY2x1ZGVzKCdMT1NUJykpIHtcbiAgICAgIHJldHVybiB7IGJnOiAncmdiYSgxMzYsIDI4LCAzNiwgMC45NiknLCBib3JkZXI6ICcjZjA5YmEyJyB9O1xuICAgIH1cbiAgICBpZiAodGV4dC5pbmNsdWRlcygnUkFJU0UnKSB8fCB0ZXh0LmluY2x1ZGVzKCdTSE9XJykgfHwgdGV4dC5pbmNsdWRlcygnV09OJykpIHtcbiAgICAgIHJldHVybiB7IGJnOiAncmdiYSgxNzAsIDEwOCwgMTYsIDAuOTcpJywgYm9yZGVyOiAnI2ZmZTU4OCcgfTtcbiAgICB9XG4gICAgcmV0dXJuIHsgYmc6ICdyZ2JhKDE2LCA4NCwgNTQsIDAuOTYpJywgYm9yZGVyOiAnIzljZjBjNScgfTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RvcFJpYmJvbihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBhbmNob3I6IFNlYXRBbmNob3IsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBzdHlsZTogeyBiZzogc3RyaW5nOyBib3JkZXI6IHN0cmluZyB9LFxuICAgIGFscGhhOiBudW1iZXIsXG4gICAgc2NhbGUgPSAxLFxuICAgIG9mZnNldFkgPSAwXG4gICk6IHZvaWQge1xuICAgIGlmIChhbHBoYSA8PSAwLjAxKSByZXR1cm47XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMuaXNDb21wYWN0IHx8IHRoaXMuaXNQb3J0cmFpdDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGFscGhhKSk7XG4gICAgY3R4LmZvbnQgPSBgODAwICR7Y29tcGFjdCA/IDExIDogMTJ9cHggJHtVSV9GT05UfWA7XG4gICAgY29uc3QgdHcgPSBNYXRoLmNlaWwoY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aCkgKyAxNjtcbiAgICBjb25zdCB0aCA9IDIwO1xuICAgIGNvbnN0IHJhd1ggPSBhbmNob3IucG9kWDtcbiAgICBjb25zdCByYXdZID0gYW5jaG9yLnBvZFkgLSBhbmNob3IucG9kSCAqIDAuNSAtIDIgKyBvZmZzZXRZO1xuICAgIGNvbnN0IGN4ID0gTWF0aC5tYXgodHcgKiAwLjUgKyA4LCBNYXRoLm1pbih0aGlzLndpZHRoIC0gdHcgKiAwLjUgLSA4LCByYXdYKSk7XG4gICAgY29uc3QgY3kgPSBNYXRoLm1heCh0aCAqIDAuNSArIDQsIE1hdGgubWluKHRoaXMuaGVpZ2h0IC0gdGggKiAwLjUgLSA0LCByYXdZKSk7XG5cbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY3R4LnNjYWxlKHNjYWxlLCBzY2FsZSk7XG5cbiAgICB0aGlzLnJvdW5kUmVjdFBhdGgoY3R4LCAtdHcgKiAwLjUsIC10aCAqIDAuNSwgdHcsIHRoLCAxMCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0eWxlLmJnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdHlsZS5ib3JkZXI7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgMCwgMC41KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2VhdENhcmRzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNlYXQ6IFBsYXllclNlYXQsXG4gICAgYW5jaG9yOiBTZWF0QW5jaG9yLFxuICAgIHN0YXRlOiBSZW5kZXJTdGF0ZSxcbiAgICBpc1dpbm5lcjogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBpZiAoc2VhdC5jYXJkcy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IHsgY2FyZFcsIGNhcmRILCBjYXJkU3BhY2luZzogc3BhY2luZyB9ID0gYW5jaG9yO1xuXG4gICAgaWYgKHNlYXQuaXNIdW1hbikge1xuICAgICAgLy8gR2VuZXJvdXMgdGFwIHRhcmdldCBjb3ZlcmluZyB0aGUgZW50aXJlIHJpZ2h0IGNhcmQgdHJheSBvZiB5b3VyIHBvZFxuICAgICAgY29uc3QgcG9kTGVmdCA9IGFuY2hvci5wb2RYIC0gYW5jaG9yLnBvZFcgKiAwLjU7XG4gICAgICBjb25zdCBwb2RUb3AgPSBhbmNob3IucG9kWSAtIGFuY2hvci5wb2RIICogMC41O1xuICAgICAgdGhpcy5wbGF5ZXJDYXJkUmVjdCA9IHtcbiAgICAgICAgeDogcG9kTGVmdCArIGFuY2hvci5zcGxpdFBvcyxcbiAgICAgICAgeTogcG9kVG9wLFxuICAgICAgICB3OiBhbmNob3IucG9kVyAtIGFuY2hvci5zcGxpdFBvcyxcbiAgICAgICAgaDogYW5jaG9yLnBvZEgsXG4gICAgICB9O1xuICAgIH1cblxuICAgIGZvciAobGV0IGMgPSAwOyBjIDwgc2VhdC5jYXJkcy5sZW5ndGg7IGMrKykge1xuICAgICAgY29uc3Qgc3RpbGxEZWFsaW5nID0gc3RhdGUuZGVhbGluZ0NhcmRzLnNvbWUoXG4gICAgICAgIChkKSA9PiBkLnNlYXRJbmRleCA9PT0gc2VhdC5pbmRleCAmJiBkLmNhcmRJbmRleCA9PT0gYyAmJiBkLnByb2dyZXNzIDwgMVxuICAgICAgKTtcbiAgICAgIGlmIChzdGlsbERlYWxpbmcpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBvZmZzZXQgPSBjIC0gMTtcbiAgICAgIGNvbnN0IGN4ID0gYW5jaG9yLmNhcmRzWCArIG9mZnNldCAqIHNwYWNpbmc7XG4gICAgICBjb25zdCBjeSA9IGFuY2hvci5jYXJkc1kgKyBNYXRoLmFicyhvZmZzZXQpICogKHNlYXQuaXNIdW1hbiA/IDMgOiAxLjUpO1xuICAgICAgY29uc3Qgcm90ID0gb2Zmc2V0ICogKHNlYXQuaXNIdW1hbiA/IDAuMDU1IDogMC4wNDUpO1xuICAgICAgY29uc3QgbGFuZEFuaW0gPSBzZWF0LmNhcmRMYW5kQW5pbVtjXSA/PyAwO1xuICAgICAgY29uc3QgbGFuZFNjYWxlID0gbGFuZEFuaW0gPiAwID8gMSArIE1hdGguc2luKGxhbmRBbmltICogTWF0aC5QSSkgKiAwLjA2NSA6IDE7XG4gICAgICBjb25zdCBsYW5kTGlmdCA9IGxhbmRBbmltID4gMCA/IC1NYXRoLnNpbihsYW5kQW5pbSAqIE1hdGguUEkpICogMy41IDogMDtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGlmIChzZWF0LmZvbGRGYWRlID4gMC4wMSkge1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxIC0gc2VhdC5mb2xkRmFkZSAqIDAuNzI7XG4gICAgICB9XG4gICAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSArIGxhbmRMaWZ0KTtcbiAgICAgIGN0eC5yb3RhdGUocm90KTtcbiAgICAgIGlmIChsYW5kU2NhbGUgIT09IDEpIHtcbiAgICAgICAgY3R4LnNjYWxlKGxhbmRTY2FsZSwgbGFuZFNjYWxlKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZmxpcCA9IHNlYXQuY2FyZEZsaXBbY107XG4gICAgICB0aGlzLmRyYXdTaW5nbGVDYXJkKGN0eCwgc2VhdC5jYXJkc1tjXSwgZmxpcCwgY2FyZFcsIGNhcmRILCBpc1dpbm5lcik7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFNob3dkb3duIGhhbmQgY2F0ZWdvcnkgcGlsbCBjbGVhbmx5IGRvY2tlZCBhbG9uZyBib3R0b20gYm9yZGVyIG9mIHJldmVhbGVkIG5vbi1zaWRlIEFJIHBvZCAoZS5nLiwgTWFyY3VzKVxuICAgIGlmIChcbiAgICAgICFzZWF0LmlzSHVtYW4gJiZcbiAgICAgIGFuY2hvci5sYXlvdXQgIT09ICdzaWRlLXZlcnRpY2FsJyAmJlxuICAgICAgKHN0YXRlLnBoYXNlID09PSAnc2hvd2Rvd24nIHx8IHN0YXRlLnBoYXNlID09PSAncm91bmRfb3ZlcicpICYmXG4gICAgICAhc2VhdC5pc0ZvbGRlZCAmJlxuICAgICAgIXNlYXQuaXNPdXQgJiZcbiAgICAgICFzdGF0ZS5zaG93ZG93bj8ud29uQnlGb2xkICYmXG4gICAgICBzZWF0LmNhcmRzLmxlbmd0aCA9PT0gMyAmJlxuICAgICAgc2VhdC5jYXJkRmxpcFsxXSA+PSAwLjU1XG4gICAgKSB7XG4gICAgICBjb25zdCBwaWxsVCA9IGVhc2VPdXRDdWJpYygoc2VhdC5jYXJkRmxpcFsxXSAtIDAuNTUpIC8gMC40NSk7XG4gICAgICBjb25zdCBldiA9IGV2YWx1YXRlSGFuZChzZWF0LmNhcmRzKTtcbiAgICAgIGNvbnN0IGxhYmVsID0gZXYuY2F0ZWdvcnlOYW1lLnRvVXBwZXJDYXNlKCk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gcGlsbFQ7XG4gICAgICBjdHguZm9udCA9IGA4MDAgMTAuNXB4ICR7VUlfRk9OVH1gO1xuICAgICAgY29uc3QgdHcgPSBNYXRoLmNlaWwoY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aCkgKyAxNDtcbiAgICAgIGNvbnN0IHRoID0gMTk7XG4gICAgICBjb25zdCBseSA9IGFuY2hvci5wb2RZICsgYW5jaG9yLnBvZEggKiAwLjUgKyAxICsgKDEgLSBwaWxsVCkgKiA1O1xuICAgICAgY29uc3QgbHggPSBNYXRoLm1heCh0dyAqIDAuNSArIDYsIE1hdGgubWluKHRoaXMud2lkdGggLSB0dyAqIDAuNSAtIDYsIGFuY2hvci5jYXJkc1gpKTtcbiAgICAgIGN0eC50cmFuc2xhdGUobHgsIGx5KTtcbiAgICAgIGNvbnN0IHBpbGxTY2FsZSA9IDAuODUgKyAwLjE1ICogcGlsbFQ7XG4gICAgICBjdHguc2NhbGUocGlsbFNjYWxlLCBwaWxsU2NhbGUpO1xuICAgICAgdGhpcy5yb3VuZFJlY3RQYXRoKGN0eCwgLXR3ICogMC41LCAtdGggKiAwLjUsIHR3LCB0aCwgOS41KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc1dpbm5lciA/ICdyZ2JhKDE2NiwgMTEyLCAxNiwgMC45OCknIDogJ3JnYmEoOSwgMjgsIDE5LCAwLjk1KSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzV2lubmVyID8gJyNmZmU1ODgnIDogJ3JnYmEoMjA4LCAxNzAsIDk2LCAwLjU1KSc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsLCAwLCAwLjUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGhseSBmYWRpbmcgXCJUQVAgVE8gUEVFS1wiIHRhZyB0dWNrZWQgY2xlYW5seSBpbnNpZGUgdGhlIGJvdHRvbSBvZiB5b3VyIGNhcmQgdHJheSB3aGlsZSBibGluZFxuICAgIGlmIChzZWF0LmlzSHVtYW4gJiYgc3RhdGUucGVla1Byb21wdEFscGhhID4gMC4wMikge1xuICAgICAgY29uc3QgbGFiZWwgPSBzdGF0ZS5pc1RvdWNoRGV2aWNlID8gJ1RBUCBUTyBQRUVLJyA6ICdDTElDSyBUTyBQRUVLJztcbiAgICAgIGNvbnN0IHRoID0gMjA7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbihzdGF0ZS5lbGFwc2VkICogMy4wKSAqIDAuMDI1O1xuICAgICAgY29uc3QgcHkgPSBhbmNob3IucG9kWSArIGFuY2hvci5wb2RIICogMC41IC0gMTQgKyAoMSAtIHN0YXRlLnBlZWtQcm9tcHRBbHBoYSkgKiA0O1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGVhc2VPdXRRdWFkKHN0YXRlLnBlZWtQcm9tcHRBbHBoYSk7XG4gICAgICBjdHguZm9udCA9IGA4MDAgMTAuNXB4ICR7VUlfRk9OVH1gO1xuICAgICAgY29uc3QgdHcgPSBNYXRoLmNlaWwoY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aCkgKyAxNjtcbiAgICAgIGNvbnN0IGx4ID0gYW5jaG9yLmNhcmRzWDtcbiAgICAgIGN0eC50cmFuc2xhdGUobHgsIHB5KTtcbiAgICAgIGN0eC5zY2FsZShwdWxzZSwgcHVsc2UpO1xuICAgICAgdGhpcy5yb3VuZFJlY3RQYXRoKGN0eCwgLXR3ICogMC41LCAtdGggKiAwLjUsIHR3LCB0aCwgMTApO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDI2LCAxNywgMC45MiknO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0OCwgMjA2LCAxMDIsIDAuOCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZWFhOCc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQobGFiZWwsIDAsIDAuNSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RlYWxpbmdDYXJkcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBhbmltIG9mIHN0YXRlLmRlYWxpbmdDYXJkcykge1xuICAgICAgaWYgKGFuaW0ucHJvZ3Jlc3MgPD0gMCB8fCBhbmltLnByb2dyZXNzID49IDEpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgYW5jaG9yID0gdGhpcy5zZWF0QW5jaG9yc1thbmltLnNlYXRJbmRleF07XG4gICAgICBjb25zdCBzZWF0ID0gc3RhdGUuc2VhdHNbYW5pbS5zZWF0SW5kZXhdO1xuICAgICAgaWYgKCFhbmNob3IgfHwgIXNlYXQpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBvZmZzZXQgPSBhbmltLmNhcmRJbmRleCAtIDE7XG4gICAgICBjb25zdCB0YXJnZXRYID0gYW5jaG9yLmNhcmRzWCArIG9mZnNldCAqIGFuY2hvci5jYXJkU3BhY2luZztcbiAgICAgIGNvbnN0IHRhcmdldFkgPSBhbmNob3IuY2FyZHNZICsgTWF0aC5hYnMob2Zmc2V0KSAqIChzZWF0LmlzSHVtYW4gPyAzIDogMS41KTtcbiAgICAgIGNvbnN0IHRhcmdldFJvdCA9IG9mZnNldCAqIChzZWF0LmlzSHVtYW4gPyAwLjA1NSA6IDAuMDQ1KTtcblxuICAgICAgY29uc3QgdCA9IGVhc2VPdXRDdWJpYyhhbmltLnByb2dyZXNzKTtcbiAgICAgIGNvbnN0IGxpZnQgPSBNYXRoLnNpbihhbmltLnByb2dyZXNzICogTWF0aC5QSSk7XG4gICAgICBjb25zdCBzdGFydFggPSB0aGlzLnNob3dEZWNrU3R1YiA/IHRoaXMuZGVja1Bvcy54IDogdGhpcy5wb3RQb3MueDtcbiAgICAgIGNvbnN0IHN0YXJ0WSA9IHRoaXMuc2hvd0RlY2tTdHViID8gdGhpcy5kZWNrUG9zLnkgOiB0aGlzLnBvdFBvcy55IC0gNjtcblxuICAgICAgLy8gR2VudGxlIHF1YWRyYXRpYyBhcmMgZnJvbSBjZW50ZXIvZGVjayB0byBzZWF0IHRyYXlcbiAgICAgIGNvbnN0IHggPSBzdGFydFggKyAodGFyZ2V0WCAtIHN0YXJ0WCkgKiB0O1xuICAgICAgY29uc3QgeSA9IHN0YXJ0WSArICh0YXJnZXRZIC0gc3RhcnRZKSAqIHQgLSBsaWZ0ICogYW5pbS5hcmNIZWlnaHQ7XG4gICAgICBjb25zdCByb3QgPSBhbmltLnN0YXJ0Um90ICogKDEgLSB0KSArIHRhcmdldFJvdCAqIHQ7XG4gICAgICBjb25zdCBzY2FsZSA9IDAuNjIgKyAwLjM4ICogZWFzZU91dFF1YWQoYW5pbS5wcm9ncmVzcykgKyBsaWZ0ICogMC4wNztcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMSwgYW5pbS5wcm9ncmVzcyAqIDcpO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHgudHJhbnNsYXRlKHgsIHkpO1xuICAgICAgY3R4LnJvdGF0ZShyb3QpO1xuICAgICAgY3R4LnNjYWxlKHNjYWxlLCBzY2FsZSk7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBgcmdiYSgwLCAwLCAwLCAkeygwLjI4ICsgbGlmdCAqIDAuMikudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gNSArIGxpZnQgKiAxMjtcbiAgICAgIGN0eC5zaGFkb3dPZmZzZXRZID0gMiArIGxpZnQgKiAxMDtcbiAgICAgIHRoaXMuZHJhd0NhcmRCYWNrKGN0eCwgYW5jaG9yLmNhcmRXLCBhbmNob3IuY2FyZEgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTaW5nbGVDYXJkKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGNhcmQ6IENhcmQsXG4gICAgZmxpcFByb2dyZXNzOiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBoaWdobGlnaHRHb2xkOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBmbGlwUHJvZ3Jlc3MpKTtcbiAgICBjb25zdCBlYXNlZCA9IGVhc2VJbk91dEN1YmljKGNsYW1wZWQpO1xuICAgIGNvbnN0IGFuZ2xlID0gZWFzZWQgKiBNYXRoLlBJO1xuICAgIGNvbnN0IHNob3dGYWNlID0gZWFzZWQgPj0gMC41O1xuICAgIGNvbnN0IHNjYWxlWCA9IE1hdGgubWF4KDAuMDMsIE1hdGguYWJzKE1hdGguY29zKGFuZ2xlKSkpO1xuICAgIGNvbnN0IGxpZnQgPSBNYXRoLnNpbihhbmdsZSk7IC8vIDAgYXQgcmVzdCwgMSBhdCA5MC1kZWdyZWUgbWlkcG9pbnRcbiAgICBjb25zdCBzY2FsZVkgPSAxICsgbGlmdCAqIDAuMDc1O1xuICAgIGNvbnN0IHNrZXdZID0gTWF0aC5zaW4oYW5nbGUgKiAyKSAqIC0wLjA1NTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgaWYgKGxpZnQgPiAwLjAwMikge1xuICAgICAgY3R4LnRyYW5zbGF0ZSgwLCAtbGlmdCAqIGggKiAwLjE0KTtcbiAgICAgIGN0eC50cmFuc2Zvcm0oMSwgc2tld1ksIDAsIDEsIDAsIDApO1xuICAgIH1cbiAgICBjdHguc2NhbGUoc2NhbGVYLCBzY2FsZVkpO1xuXG4gICAgY3R4LnNoYWRvd0NvbG9yID0gaGlnaGxpZ2h0R29sZFxuICAgICAgPyAncmdiYSgyNTUsIDIxNCwgOTIsIDAuNzIpJ1xuICAgICAgOiBgcmdiYSgwLCAwLCAwLCAkeygwLjQgKyBsaWZ0ICogMC4xNCkudG9GaXhlZCgzKX0pYDtcbiAgICBjdHguc2hhZG93Qmx1ciA9IGhpZ2hsaWdodEdvbGQgPyAxNCA6IDYgKyBsaWZ0ICogMTI7XG4gICAgY3R4LnNoYWRvd09mZnNldFkgPSBoaWdobGlnaHRHb2xkID8gMCA6IDMgKyBsaWZ0ICogMTE7XG5cbiAgICBpZiAoIXNob3dGYWNlKSB7XG4gICAgICB0aGlzLmRyYXdDYXJkQmFjayhjdHgsIHcsIGgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRyYXdDYXJkRmFjZShjdHgsIGNhcmQsIHcsIGgsIGhpZ2hsaWdodEdvbGQpO1xuICAgICAgLy8gU3VidGxlIHNwZWN1bGFyIHNoZWVuIHN3ZWVwIGFzIHRoZSBjYXJkIGZhY2UgdHVybnMgaW50byB0aGUgbGlnaHRcbiAgICAgIGlmIChlYXNlZCA+IDAuNSAmJiBlYXNlZCA8IDAuOTIpIHtcbiAgICAgICAgY29uc3Qgc2hlZW5UID0gKGVhc2VkIC0gMC41KSAvIDAuNDI7XG4gICAgICAgIGNvbnN0IHNoZWVuQWxwaGEgPSBNYXRoLnNpbihzaGVlblQgKiBNYXRoLlBJKSAqIDAuMjQ7XG4gICAgICAgIGNvbnN0IHIgPSBNYXRoLm1heCgzLjUsIHcgKiAwLjA5KTtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgdGhpcy5yb3VuZFJlY3RQYXRoKGN0eCwgLXcgKiAwLjUsIC1oICogMC41LCB3LCBoLCByKTtcbiAgICAgICAgY3R4LmNsaXAoKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgtdyAqIDAuNiwgLWggKiAwLjUsIHcgKiAwLjYsIGggKiAwLjUpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDI1MiwgMjMyLCAwKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcChNYXRoLm1pbigwLjk1LCBNYXRoLm1heCgwLjA1LCBzaGVlblQpKSwgYHJnYmEoMjU1LCAyNTIsIDIzMiwgJHtzaGVlbkFscGhhLnRvRml4ZWQoMyl9KWApO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDI1MiwgMjMyLCAwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KC13ICogMC41LCAtaCAqIDAuNSwgdywgaCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhcmRCYWNrKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHIgPSBNYXRoLm1heCgzLjUsIHcgKiAwLjA5KTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIHRoaXMucm91bmRSZWN0UGF0aChjdHgsIC13ICogMC41LCAtaCAqIDAuNSwgdywgaCwgcik7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIGlmICh0aGlzLmFzc2V0cy5jYXJkQmFjaykge1xuICAgICAgY3R4LmRyYXdJbWFnZShcbiAgICAgICAgdGhpcy5hc3NldHMuY2FyZEJhY2ssXG4gICAgICAgIENBUkRfQkFDS19TUkMueCxcbiAgICAgICAgQ0FSRF9CQUNLX1NSQy55LFxuICAgICAgICBDQVJEX0JBQ0tfU1JDLncsXG4gICAgICAgIENBUkRfQkFDS19TUkMuaCxcbiAgICAgICAgLXcgKiAwLjUsXG4gICAgICAgIC1oICogMC41LFxuICAgICAgICB3LFxuICAgICAgICBoXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM3YzEyMjInO1xuICAgICAgY3R4LmZpbGxSZWN0KC13ICogMC41LCAtaCAqIDAuNSwgdywgaCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2U1YzE2YSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zdHJva2VSZWN0KC13ICogMC41ICsgNCwgLWggKiAwLjUgKyA0LCB3IC0gOCwgaCAtIDgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgdGhpcy5yb3VuZFJlY3RQYXRoKGN0eCwgLXcgKiAwLjUsIC1oICogMC41LCB3LCBoLCByKTtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDgsIDIzNiwgMjA2LCAwLjg1KSc7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2FyZEZhY2UoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY2FyZDogQ2FyZCxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGhpZ2hsaWdodEdvbGQ6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgciA9IE1hdGgubWF4KDMuNSwgdyAqIDAuMDkpO1xuICAgIGNvbnN0IGlzUmVkID0gY2FyZC5zdWl0ID09PSAnaGVhcnRzJyB8fCBjYXJkLnN1aXQgPT09ICdkaWFtb25kcyc7XG4gICAgY29uc3QgaW5rID0gaXNSZWQgPyAnI2I4MWQyYScgOiAnIzE4MWMyNCc7XG4gICAgY29uc3QgcmFua1N0ciA9IHJhbmtUb0xhYmVsKGNhcmQucmFuayk7XG4gICAgY29uc3Qgc3VpdFN5bSA9IFNVSVRfU1lNQk9MW2NhcmQuc3VpdF07XG5cbiAgICB0aGlzLnJvdW5kUmVjdFBhdGgoY3R4LCAtdyAqIDAuNSwgLWggKiAwLjUsIHcsIGgsIHIpO1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoLXcgKiAwLjUsIC1oICogMC41LCB3ICogMC41LCBoICogMC41KTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZmRmNycpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjZjNlYmQ4Jyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5zaGFkb3dDb2xvciA9ICd0cmFuc3BhcmVudCc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgIGN0eC5zaGFkb3dPZmZzZXRZID0gMDtcblxuICAgIGN0eC5saW5lV2lkdGggPSBoaWdobGlnaHRHb2xkID8gMi4yIDogMS4xO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGhpZ2hsaWdodEdvbGQgPyAnI2VhYjkzYicgOiAnI2M2Yjc5Nyc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgdGhpcy5yb3VuZFJlY3RQYXRoKGN0eCwgLXcgKiAwLjUgKyAyLjUsIC1oICogMC41ICsgMi41LCB3IC0gNSwgaCAtIDUsIE1hdGgubWF4KDIsIHIgLSAyKSk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDAuNztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODIsIDE1MiwgOTIsIDAuMzIpJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjb25zdCBjb3JuZXJGb250ID0gTWF0aC5yb3VuZCh3ICogMC4yOCk7XG4gICAgY29uc3QgY29ybmVyU3VpdCA9IE1hdGgucm91bmQodyAqIDAuMjIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBpbms7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb3JuZXJGb250fXB4ICR7RElTUExBWV9GT05UfWA7XG4gICAgY3R4LmZpbGxUZXh0KHJhbmtTdHIsIC13ICogMC41ICsgdyAqIDAuMjEsIC1oICogMC41ICsgaCAqIDAuMDYpO1xuICAgIGN0eC5mb250ID0gYCR7Y29ybmVyU3VpdH1weCBHZW9yZ2lhLCBzZXJpZmA7XG4gICAgY3R4LmZpbGxUZXh0KHN1aXRTeW0sIC13ICogMC41ICsgdyAqIDAuMjEsIC1oICogMC41ICsgaCAqIDAuMjgpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgucm90YXRlKE1hdGguUEkpO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2Nvcm5lckZvbnR9cHggJHtESVNQTEFZX0ZPTlR9YDtcbiAgICBjdHguZmlsbFRleHQocmFua1N0ciwgLXcgKiAwLjUgKyB3ICogMC4yMSwgLWggKiAwLjUgKyBoICogMC4wNik7XG4gICAgY3R4LmZvbnQgPSBgJHtjb3JuZXJTdWl0fXB4IEdlb3JnaWEsIHNlcmlmYDtcbiAgICBjdHguZmlsbFRleHQoc3VpdFN5bSwgLXcgKiAwLjUgKyB3ICogMC4yMSwgLWggKiAwLjUgKyBoICogMC4yOCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgaWYgKGNhcmQucmFuayA+PSAxMSAmJiBjYXJkLnJhbmsgPD0gMTMpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgdyAqIDAuMjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc1JlZCA/ICdyZ2JhKDE4NCwgMjksIDQyLCAwLjA5KScgOiAncmdiYSgyNCwgMjgsIDM2LCAwLjA4KSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE5OCwgMTU0LCA2OCwgMC43NSknO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gaW5rO1xuICAgICAgY3R4LmZvbnQgPSBgNzAwICR7TWF0aC5yb3VuZCh3ICogMC4zNSl9cHggJHtESVNQTEFZX0ZPTlR9YDtcbiAgICAgIGN0eC5maWxsVGV4dChyYW5rU3RyLCAwLCAtaCAqIDAuMDIpO1xuICAgICAgY3R4LmZvbnQgPSBgJHtNYXRoLnJvdW5kKHcgKiAwLjIyKX1weCBHZW9yZ2lhLCBzZXJpZmA7XG4gICAgICBjdHguZmlsbFRleHQoc3VpdFN5bSwgMCwgaCAqIDAuMTYpO1xuICAgIH0gZWxzZSBpZiAoY2FyZC5yYW5rID09PSAxNCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGluaztcbiAgICAgIGN0eC5mb250ID0gYCR7TWF0aC5yb3VuZCh3ICogMC41Nil9cHggR2VvcmdpYSwgc2VyaWZgO1xuICAgICAgY3R4LmZpbGxUZXh0KHN1aXRTeW0sIDAsIDIpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaW5rO1xuICAgICAgY3R4LmZvbnQgPSBgJHtNYXRoLnJvdW5kKHcgKiAwLjQ0KX1weCBHZW9yZ2lhLCBzZXJpZmA7XG4gICAgICBjdHguZmlsbFRleHQoc3VpdFN5bSwgMCwgMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Rmx5aW5nQ2hpcHMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGNoaXBzOiBGbHlpbmdDaGlwW10pOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlU2l6ZSA9IHRoaXMuaXNDb21wYWN0IHx8IHRoaXMuaXNQb3J0cmFpdCA/IDIxIDogMjc7XG4gICAgZm9yIChjb25zdCBjIG9mIGNoaXBzKSB7XG4gICAgICBpZiAoYy5wcm9ncmVzcyA8PSAwIHx8IGMucHJvZ3Jlc3MgPj0gMSkgY29udGludWU7XG4gICAgICBjb25zdCB0ID0gZWFzZU91dEN1YmljKGMucHJvZ3Jlc3MpO1xuICAgICAgY29uc3QgbGlmdCA9IE1hdGguc2luKGMucHJvZ3Jlc3MgKiBNYXRoLlBJKTtcblxuICAgICAgLy8gQ29tcHV0ZSBwZXJwZW5kaWN1bGFyIG5vcm1hbCBmb3IgZ2VudGxlIGxhdGVyYWwgZmFuLW91dCBjdXJ2ZVxuICAgICAgY29uc3QgZHggPSBjLnRvWCAtIGMuZnJvbVg7XG4gICAgICBjb25zdCBkeSA9IGMudG9ZIC0gYy5mcm9tWTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICAgIGNvbnN0IG54ID0gLWR5IC8gZGlzdDtcbiAgICAgIGNvbnN0IG55ID0gZHggLyBkaXN0O1xuXG4gICAgICBjb25zdCBncm91bmRYID0gYy5mcm9tWCArIGR4ICogdCArIG54ICogYy5jdXJ2ZU9mZnNldCAqIGxpZnQ7XG4gICAgICBjb25zdCBncm91bmRZID0gYy5mcm9tWSArIGR5ICogdCArIG55ICogYy5jdXJ2ZU9mZnNldCAqIGxpZnQ7XG4gICAgICBjb25zdCBjaGlwWSA9IGdyb3VuZFkgLSBsaWZ0ICogYy5hcmNIZWlnaHQ7XG4gICAgICBjb25zdCBzY2FsZSA9IDAuODYgKyBsaWZ0ICogMC4yMiArICgxIC0gbGlmdCkgKiAwLjEyO1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1pbigxLCBjLnByb2dyZXNzICogOCkgKiBNYXRoLm1pbigxLCAoMSAtIGMucHJvZ3Jlc3MpICogOSk7XG4gICAgICBjb25zdCBzaXplID0gYmFzZVNpemUgKiBzY2FsZTtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuXG4gICAgICAvLyBHcm91bmQgc2hhZG93IGVsbGlwc2UgZGlyZWN0bHkgb24gdGhlIGZlbHQgYmVsb3cgdGhlIGFyY2VkIGNoaXBcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKFxuICAgICAgICBncm91bmRYLFxuICAgICAgICBncm91bmRZICsgNCxcbiAgICAgICAgYmFzZVNpemUgKiAoMC40MiAtIGxpZnQgKiAwLjEpLFxuICAgICAgICBiYXNlU2l6ZSAqICgwLjI0IC0gbGlmdCAqIDAuMDYpLFxuICAgICAgICAwLFxuICAgICAgICAwLFxuICAgICAgICBNYXRoLlBJICogMlxuICAgICAgKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgwLCAwLCAwLCAkeygwLjM0IC0gbGlmdCAqIDAuMTQpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBGbHlpbmcgY2hpcFxuICAgICAgdGhpcy5kcmF3U2luZ2xlQ2hpcChjdHgsIGdyb3VuZFgsIGNoaXBZLCBzaXplLCBjLmRlbm9tSW5kZXgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTcGFya2xlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwYXJrbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGBoc2woJHtzLmh1ZX0sIDkyJSwgNjglKWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCwgcy55LCBzLnNpemUgKiBhbHBoYSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByb3VuZFJlY3RQYXRoKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcmFkID0gTWF0aC5taW4ociwgdyAqIDAuNSwgaCAqIDAuNSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHJhZCwgeSk7XG4gICAgY3R4LmFyY1RvKHggKyB3LCB5LCB4ICsgdywgeSArIGgsIHJhZCk7XG4gICAgY3R4LmFyY1RvKHggKyB3LCB5ICsgaCwgeCwgeSArIGgsIHJhZCk7XG4gICAgY3R4LmFyY1RvKHgsIHkgKyBoLCB4LCB5LCByYWQpO1xuICAgIGN0eC5hcmNUbyh4LCB5LCB4ICsgdywgeSwgcmFkKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFBva2VyVGFibGVHYW1lLCBVSVN0YXRlVmlldyB9IGZyb20gJy4vZ2FtZSc7XG5pbXBvcnQgeyBUYWJsZVJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5cbmZ1bmN0aW9uIGJ5SWQ8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCB7XG4gIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgRE9NIGVsZW1lbnQgIyR7aWR9YCk7XG4gIHJldHVybiBlbCBhcyBUO1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgQGZvbnQtZmFjZSBkaXNwbGF5IGZvbnQgc28gY2FudmFzIHRleHQgcmVuZGVycyBjbGVhbmx5IGltbWVkaWF0ZWx5XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICBdKTtcbiAgfVxuXG4gIGNvbnN0IGNhbnZhcyA9IGJ5SWQ8SFRNTENhbnZhc0VsZW1lbnQ+KCd0YWJsZS1jYW52YXMnKTtcbiAgY29uc3QgdGl0bGVPdmVybGF5ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3RpdGxlLW92ZXJsYXknKTtcbiAgY29uc3QgaHVkUm9vdCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdodWQtcm9vdCcpO1xuICBjb25zdCBydWxlc01vZGFsID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3J1bGVzLW1vZGFsJyk7XG4gIGNvbnN0IHNob3dkb3duQmFubmVyID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3Nob3dkb3duLWJhbm5lcicpO1xuICBjb25zdCBzaG93ZG93blRpdGxlID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3Nob3dkb3duLXRpdGxlJyk7XG4gIGNvbnN0IHNob3dkb3duRGV0YWlsID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3Nob3dkb3duLWRldGFpbCcpO1xuICBjb25zdCBhY3Rpb25CYXIgPSBieUlkPEhUTUxEaXZFbGVtZW50PignYWN0aW9uLWJhcicpO1xuICBjb25zdCByb3VuZE92ZXJCYXIgPSBieUlkPEhUTUxEaXZFbGVtZW50Pigncm91bmQtb3Zlci1iYXInKTtcbiAgY29uc3QgbWF0Y2hPdmVyTW9kYWwgPSBieUlkPEhUTUxEaXZFbGVtZW50PignbWF0Y2gtb3Zlci1tb2RhbCcpO1xuICBjb25zdCBtYXRjaE92ZXJIZWFkaW5nID0gYnlJZDxIVE1MSGVhZGluZ0VsZW1lbnQ+KCdtYXRjaC1vdmVyLWhlYWRpbmcnKTtcbiAgY29uc3QgbWF0Y2hPdmVyQm9keSA9IGJ5SWQ8SFRNTFBhcmFncmFwaEVsZW1lbnQ+KCdtYXRjaC1vdmVyLWJvZHknKTtcblxuICBjb25zdCBidG5TdGFydCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc3RhcnQnKTtcbiAgY29uc3QgYnRuUnVsZXMgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXJ1bGVzJyk7XG4gIGNvbnN0IGJ0bkNsb3NlUnVsZXMgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWNsb3NlLXJ1bGVzJyk7XG4gIGNvbnN0IGJ0bk11dGUgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcblxuICBjb25zdCBidG5CZXQgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWJldCcpO1xuICBjb25zdCBidG5SYWlzZSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcmFpc2UnKTtcbiAgY29uc3QgYnRuU2hvdyA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc2hvdycpO1xuICBjb25zdCBidG5TaWRlU2hvdyA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc2lkZXNob3cnKTtcbiAgY29uc3QgYnRuRm9sZCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZm9sZCcpO1xuXG4gIGNvbnN0IGJ0bk5leHRSb3VuZCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbmV4dC1yb3VuZCcpO1xuICBjb25zdCBidG5SZWJ1eSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcmVidXknKTtcbiAgY29uc3QgYnRuTmV3TWF0Y2ggPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW5ldy1tYXRjaCcpO1xuICBjb25zdCBidG5Nb2RhbFJlYnV5ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1tb2RhbC1yZWJ1eScpO1xuICBjb25zdCBidG5Nb2RhbE5ld01hdGNoID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1tb2RhbC1uZXctbWF0Y2gnKTtcblxuICBjb25zdCBzdGF0QmVzdCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50Pignc3RhdC1iZXN0Jyk7XG4gIGNvbnN0IHN0YXRXaW5zID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdzdGF0LXdpbnMnKTtcblxuICBjb25zdCByZW5kZXJlciA9IG5ldyBUYWJsZVJlbmRlcmVyKGNhbnZhcyk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcigpO1xuXG4gIC8vIExvYWQgcmFzdGVyIGFzc2V0cyB3aXRob3V0IGJsb2NraW5nIGluaXRpYWwgdGl0bGUgZnJhbWVcbiAgcmVuZGVyZXIubG9hZEFzc2V0cygpLmNhdGNoKCgpID0+IHt9KTtcblxuICBjb25zdCB1cGRhdGVVSSA9ICh2OiBVSVN0YXRlVmlldyk6IHZvaWQgPT4ge1xuICAgIGNvbnN0IG9uVGl0bGUgPSB2LnBoYXNlID09PSAndGl0bGUnO1xuICAgIHRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhb25UaXRsZSk7XG4gICAgaHVkUm9vdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBvblRpdGxlKTtcblxuICAgIHN0YXRCZXN0LnRleHRDb250ZW50ID0gdi5zdGF0cy5iZXN0QmFua3JvbGwudG9Mb2NhbGVTdHJpbmcoKTtcbiAgICBzdGF0V2lucy50ZXh0Q29udGVudCA9IGAke3Yuc3RhdHMuaGFuZHNXb259YDtcbiAgICBidG5NdXRlLnRleHRDb250ZW50ID0gdi5zdGF0cy5tdXRlZCA/ICdNdXRlZCcgOiAnU291bmQnO1xuICAgIGJ0bk11dGUuc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBTdHJpbmcodi5zdGF0cy5tdXRlZCkpO1xuXG4gICAgaWYgKG9uVGl0bGUpIHJldHVybjtcblxuICAgIGNvbnN0IGlzUm91bmRPdmVyID0gdi5waGFzZSA9PT0gJ3JvdW5kX292ZXInO1xuICAgIGNvbnN0IGlzTWF0Y2hPdmVyID0gdi5waGFzZSA9PT0gJ21hdGNoX292ZXInO1xuXG4gICAgLy8gU2hvd2Rvd24gYmFubmVyXG4gICAgY29uc3Qgc2hvd1Jlc3VsdCA9IGlzUm91bmRPdmVyICYmIHYuc2hvd2Rvd24gIT09IG51bGw7XG4gICAgc2hvd2Rvd25CYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3dSZXN1bHQpO1xuICAgIGlmIChzaG93UmVzdWx0ICYmIHYuc2hvd2Rvd24pIHtcbiAgICAgIGNvbnN0IHBsYXllcldvbiA9IHYuc2hvd2Rvd24ud2lubmVySW5kZXggPT09IDA7XG4gICAgICBzaG93ZG93bkJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdwbGF5ZXItd29uJywgcGxheWVyV29uKTtcbiAgICAgIHNob3dkb3duVGl0bGUudGV4dENvbnRlbnQgPSBwbGF5ZXJXb25cbiAgICAgICAgPyBgWW91IFdpbiArJHt2LnNob3dkb3duLnBvdFdvbi50b0xvY2FsZVN0cmluZygpfSBDaGlwcyFgXG4gICAgICAgIDogYCR7di5zaG93ZG93bi53aW5uZXJOYW1lfSBXaW5zICske3Yuc2hvd2Rvd24ucG90V29uLnRvTG9jYWxlU3RyaW5nKCl9IENoaXBzYDtcbiAgICAgIHNob3dkb3duRGV0YWlsLnRleHRDb250ZW50ID0gdi5zaG93ZG93bi53b25CeUZvbGRcbiAgICAgICAgPyAnQWxsIG90aGVyIHBsYXllcnMgZm9sZGVkJ1xuICAgICAgICA6IHYuc2hvd2Rvd24ud29uQnlTdWl0VGllQnJlYWtlciAmJiB2LnNob3dkb3duLnRpZUJyZWFrZXJTdWl0XG4gICAgICAgICAgPyBgJHt2LnNob3dkb3duLndpbm5pbmdIYW5kPy5kZXRhaWxMYWJlbCA/PyAnJ30gXHUyMDIyIFN1aXQgVGllLUJyZWFrZXIhYFxuICAgICAgICAgIDogdi5zaG93ZG93bi53aW5uaW5nSGFuZD8uZGV0YWlsTGFiZWwgPz8gJyc7XG4gICAgfVxuXG4gICAgLy8gQmV0dGluZyBhY3Rpb24gYmFyIHZzIFJvdW5kLU92ZXIgYmFyXG4gICAgYWN0aW9uQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzUm91bmRPdmVyIHx8IGlzTWF0Y2hPdmVyKTtcbiAgICBhY3Rpb25CYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtbXktdHVybicsIHYuaXNQbGF5ZXJUdXJuICYmICFpc1JvdW5kT3ZlciAmJiAhaXNNYXRjaE92ZXIpO1xuICAgIGFjdGlvbkJhci5jbGFzc0xpc3QudG9nZ2xlKCdpcy13YWl0aW5nJywgIXYuaXNQbGF5ZXJUdXJuICYmICFpc1JvdW5kT3ZlciAmJiAhaXNNYXRjaE92ZXIpO1xuICAgIHJvdW5kT3ZlckJhci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNSb3VuZE92ZXIpO1xuICAgIG1hdGNoT3Zlck1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc01hdGNoT3Zlcik7XG5cbiAgICBpZiAoaXNNYXRjaE92ZXIpIHtcbiAgICAgIGlmICh2LmFsbE9wcG9uZW50c0J1c3RlZCkge1xuICAgICAgICBtYXRjaE92ZXJIZWFkaW5nLnRleHRDb250ZW50ID0gJ1RhYmxlIENsZWFyZWQhJztcbiAgICAgICAgbWF0Y2hPdmVyQm9keS50ZXh0Q29udGVudCA9IGBZb3Ugc3dlcHQgZXZlcnkgb3Bwb25lbnQgb2ZmIHRoZSB0YWJsZSB3aXRoICR7di5wbGF5ZXJDaGlwcy50b0xvY2FsZVN0cmluZygpfSBjaGlwcy5gO1xuICAgICAgICBidG5Nb2RhbFJlYnV5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbWF0Y2hPdmVySGVhZGluZy50ZXh0Q29udGVudCA9ICdPdXQgb2YgQ2hpcHMnO1xuICAgICAgICBtYXRjaE92ZXJCb2R5LnRleHRDb250ZW50ID0gJ1lvdXIgc3RhY2sgcmFuIGRyeS4gUmVidXkgMSwwMDAgY2hpcHMgdG8gY29udGludWUgb3Igc3RhcnQgYSBmcmVzaCBtYXRjaC4nO1xuICAgICAgICBidG5Nb2RhbFJlYnV5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChpc1JvdW5kT3Zlcikge1xuICAgICAgYnRuTmV4dFJvdW5kLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHYucGxheWVyQnVzdGVkIHx8IHYuYWxsT3Bwb25lbnRzQnVzdGVkKTtcbiAgICAgIGJ0blJlYnV5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF2LnBsYXllckJ1c3RlZCk7XG4gICAgICBidG5OZXdNYXRjaC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhKHYucGxheWVyQnVzdGVkIHx8IHYuYWxsT3Bwb25lbnRzQnVzdGVkKSk7XG4gICAgfVxuXG4gICAgLy8gQ29udGV4dHVhbCBhY3Rpb24gYnV0dG9uc1xuICAgIGJ0bkJldC5kaXNhYmxlZCA9ICF2LmNhbkJldDtcbiAgICBidG5CZXQuaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwiYnRuLW1haW5cIj4ke3YuYmV0TGFiZWx9PC9zcGFuPjxzcGFuIGNsYXNzPVwiYnRuLXN1YlwiPiR7di5iZXRDb3N0fTwvc3Bhbj5gO1xuXG4gICAgYnRuUmFpc2UuZGlzYWJsZWQgPSAhdi5jYW5SYWlzZTtcbiAgICBidG5SYWlzZS5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJidG4tbWFpblwiPlJhaXNlIDJcdTAwRDc8L3NwYW4+PHNwYW4gY2xhc3M9XCJidG4tc3ViXCI+JHt2LnJhaXNlQ29zdH08L3NwYW4+YDtcblxuICAgIGJ0blNob3cuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXYuY2FuU2hvdyk7XG4gICAgYnRuU2hvdy5kaXNhYmxlZCA9ICF2LmNhblNob3c7XG4gICAgYnRuU2hvdy5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJidG4tbWFpblwiPlNob3c8L3NwYW4+PHNwYW4gY2xhc3M9XCJidG4tc3ViXCI+JHt2LnNob3dDb3N0fTwvc3Bhbj5gO1xuXG4gICAgYnRuU2lkZVNob3cuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXYuY2FuU2lkZVNob3cpO1xuICAgIGJ0blNpZGVTaG93LmRpc2FibGVkID0gIXYuY2FuU2lkZVNob3c7XG4gICAgYnRuU2lkZVNob3cuaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwiYnRuLW1haW5cIj5TaWRlIFNob3c8L3NwYW4+PHNwYW4gY2xhc3M9XCJidG4tc3ViXCI+JHt2LnNpZGVTaG93Q29zdH08L3NwYW4+YDtcblxuICAgIGJ0bkZvbGQuZGlzYWJsZWQgPSAhdi5jYW5Gb2xkO1xuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUG9rZXJUYWJsZUdhbWUocmVuZGVyZXIsIGF1ZGlvLCB1cGRhdGVVSSk7XG4gIHVwZGF0ZVVJKGdhbWUuZ2V0VUlTdGF0ZSgpKTtcblxuICAvLyBCdXR0b24gYmluZGluZ3NcbiAgYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBnYW1lLnN0YXJ0TmV3TWF0Y2goKSk7XG4gIGJ0bkJldC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGdhbWUuaHVtYW5CZXQoZmFsc2UpKTtcbiAgYnRuUmFpc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBnYW1lLmh1bWFuQmV0KHRydWUpKTtcbiAgYnRuRm9sZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGdhbWUuaHVtYW5Gb2xkKCkpO1xuICBidG5TaG93LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gZ2FtZS5odW1hblNob3coKSk7XG4gIGJ0blNpZGVTaG93LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gZ2FtZS5odW1hblNpZGVTaG93KCkpO1xuICBidG5OZXh0Um91bmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBnYW1lLnN0YXJ0TmV4dFJvdW5kKCkpO1xuICBidG5SZWJ1eS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGdhbWUucmVidXlQbGF5ZXIoKSk7XG4gIGJ0bk5ld01hdGNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gZ2FtZS5zdGFydE5ld01hdGNoKCkpO1xuICBidG5Nb2RhbFJlYnV5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gZ2FtZS5yZWJ1eVBsYXllcigpKTtcbiAgYnRuTW9kYWxOZXdNYXRjaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGdhbWUuc3RhcnROZXdNYXRjaCgpKTtcblxuICBidG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gZ2FtZS50b2dnbGVNdXRlKCkpO1xuICBidG5SdWxlcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2soKTtcbiAgICBhdWRpby5wbGF5KCdidXR0b25fY2xpY2snKTtcbiAgICBydWxlc01vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicpO1xuICB9KTtcbiAgYnRuQ2xvc2VSdWxlcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby5wbGF5KCdidXR0b25fY2xpY2snKTtcbiAgICBydWxlc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9KTtcbiAgcnVsZXNNb2RhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgaWYgKGUudGFyZ2V0ID09PSBydWxlc01vZGFsKSB7XG4gICAgICBydWxlc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gVGFwL0NsaWNrIGRpcmVjdGx5IG9uIGh1bWFuJ3MgZmFjZS1kb3duIGNhcmRzIHRvIFBlZWtcbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICBhdWRpby51bmxvY2soKTtcbiAgICBpZiAocmVuZGVyZXIuaXNQb2ludE9uUGxheWVyQ2FyZHMoZS5jbGllbnRYLCBlLmNsaWVudFkpKSB7XG4gICAgICBnYW1lLnBlZWtIdW1hbkNhcmRzKCk7XG4gICAgfVxuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgcGxheWVyc1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUucmVwZWF0KSByZXR1cm47XG4gICAgY29uc3Qga2V5ID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcbiAgICBpZiAoa2V5ID09PSAnZXNjYXBlJyAmJiAhcnVsZXNNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICBydWxlc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzbmFwID0gZ2FtZS5nZXRTbmFwc2hvdCgpO1xuICAgIGlmIChzbmFwLnBoYXNlID09PSAndGl0bGUnICYmIChrZXkgPT09ICdlbnRlcicgfHwga2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBnYW1lLnN0YXJ0TmV3TWF0Y2goKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGtleSA9PT0gJ20nKSB7XG4gICAgICBnYW1lLnRvZ2dsZU11dGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNuYXAucGhhc2UgPT09ICdiZXR0aW5nJykge1xuICAgICAgaWYgKGtleSA9PT0gJ3AnKSBnYW1lLnBlZWtIdW1hbkNhcmRzKCk7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICdjJyB8fCBrZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGdhbWUuaHVtYW5CZXQoZmFsc2UpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdyJykgZ2FtZS5odW1hbkJldCh0cnVlKTtcbiAgICAgIGVsc2UgaWYgKGtleSA9PT0gJ2YnKSBnYW1lLmh1bWFuRm9sZCgpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAncycpIHtcbiAgICAgICAgY29uc3QgdWkgPSBnYW1lLmdldFVJU3RhdGUoKTtcbiAgICAgICAgaWYgKHVpLmNhblNob3cpIGdhbWUuaHVtYW5TaG93KCk7XG4gICAgICAgIGVsc2UgaWYgKHVpLmNhblNpZGVTaG93KSBnYW1lLmh1bWFuU2lkZVNob3coKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHNuYXAucGhhc2UgPT09ICdyb3VuZF9vdmVyJyAmJiAoa2V5ID09PSAnZW50ZXInIHx8IGtleSA9PT0gJ24nIHx8IGtleSA9PT0gJyAnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgY29uc3QgdWkgPSBnYW1lLmdldFVJU3RhdGUoKTtcbiAgICAgIGlmICh1aS5wbGF5ZXJCdXN0ZWQpIGdhbWUucmVidXlQbGF5ZXIoKTtcbiAgICAgIGVsc2UgaWYgKHVpLmFsbE9wcG9uZW50c0J1c3RlZCkgZ2FtZS5zdGFydE5ld01hdGNoKCk7XG4gICAgICBlbHNlIGdhbWUuc3RhcnROZXh0Um91bmQoKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFJlc2l6ZSBoYW5kbGVyXG4gIGNvbnN0IG9uUmVzaXplID0gKCkgPT4gcmVuZGVyZXIucmVzaXplKCk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgLy8gTWFpbiBhbmltYXRpb24gbG9vcFxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgbG9vcCA9IChub3c6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCAobm93IC0gbGFzdFRpbWUpIC8gMTAwMCkpO1xuICAgIGxhc3RUaW1lID0gbm93O1xuICAgIGdhbWUudGljayhkdCk7XG4gICAgZ2FtZS5yZW5kZXIoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgZGVidWdnaW5nXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBnYW1lLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgICAgd2hpbGUgKHJlbWFpbmluZyA+IDApIHtcbiAgICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW1haW5pbmcpO1xuICAgICAgICBnYW1lLnRpY2soZHQpO1xuICAgICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgICB9XG4gICAgICBnYW1lLnJlbmRlcigpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0TWF0Y2goKSB7XG4gICAgICBnYW1lLnN0YXJ0TmV3TWF0Y2goKTtcbiAgICB9LFxuICAgIHBlZWsoKSB7XG4gICAgICBnYW1lLnBlZWtIdW1hbkNhcmRzKCk7XG4gICAgfSxcbiAgICBiZXQocmFpc2UgPSBmYWxzZSkge1xuICAgICAgZ2FtZS5odW1hbkJldChyYWlzZSk7XG4gICAgfSxcbiAgICBmb2xkKCkge1xuICAgICAgZ2FtZS5odW1hbkZvbGQoKTtcbiAgICB9LFxuICAgIHNob3coKSB7XG4gICAgICBnYW1lLmh1bWFuU2hvdygpO1xuICAgIH0sXG4gICAgc2lkZVNob3coKSB7XG4gICAgICBnYW1lLmh1bWFuU2lkZVNob3coKTtcbiAgICB9LFxuICAgIG5leHRSb3VuZCgpIHtcbiAgICAgIGdhbWUuc3RhcnROZXh0Um91bmQoKTtcbiAgICB9LFxuICB9O1xufVxuXG5ib290KCkuY2F0Y2goKGVycikgPT4ge1xuICBjb25zb2xlLmVycm9yKCdSb3lhbCBGbHVzaCBUaHJlZSBmYWlsZWQgdG8gYm9vdDonLCBlcnIpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFVQSxPQUFDLFdBQVc7QUFFVjtBQVNBLFlBQUlBLGdCQUFlLFdBQVc7QUFDNUIsZUFBSyxLQUFLO0FBQUEsUUFDWjtBQUNBLFFBQUFBLGNBQWEsWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFLdkIsTUFBTSxXQUFXO0FBQ2YsZ0JBQUksT0FBTyxRQUFRQztBQUduQixpQkFBSyxXQUFXO0FBR2hCLGlCQUFLLGtCQUFrQixDQUFDO0FBQ3hCLGlCQUFLLGdCQUFnQjtBQUdyQixpQkFBSyxVQUFVLENBQUM7QUFDaEIsaUJBQUssU0FBUyxDQUFDO0FBQ2YsaUJBQUssU0FBUztBQUNkLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxnQkFBZ0I7QUFDckIsaUJBQUssYUFBYyxPQUFPLFdBQVcsZUFBZSxPQUFPLFlBQWEsT0FBTyxZQUFZO0FBRzNGLGlCQUFLLGFBQWE7QUFDbEIsaUJBQUssVUFBVTtBQUNmLGlCQUFLLGdCQUFnQjtBQUNyQixpQkFBSyxjQUFjO0FBQ25CLGlCQUFLLE1BQU07QUFHWCxpQkFBSyxhQUFhO0FBR2xCLGlCQUFLLE9BQU87QUFFWixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxRQUFRLFNBQVMsS0FBSztBQUNwQixnQkFBSSxPQUFPLFFBQVFBO0FBQ25CLGtCQUFNLFdBQVcsR0FBRztBQUdwQixnQkFBSSxDQUFDLEtBQUssS0FBSztBQUNiLGdDQUFrQjtBQUFBLFlBQ3BCO0FBRUEsZ0JBQUksT0FBTyxRQUFRLGVBQWUsT0FBTyxLQUFLLE9BQU8sR0FBRztBQUN0RCxtQkFBSyxVQUFVO0FBR2Ysa0JBQUksS0FBSyxRQUFRO0FBQ2YsdUJBQU87QUFBQSxjQUNUO0FBR0Esa0JBQUksS0FBSyxlQUFlO0FBQ3RCLHFCQUFLLFdBQVcsS0FBSyxlQUFlLEtBQUtBLFFBQU8sSUFBSSxXQUFXO0FBQUEsY0FDakU7QUFHQSx1QkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLE9BQU8sUUFBUSxLQUFLO0FBQ3ZDLG9CQUFJLENBQUMsS0FBSyxPQUFPLENBQUMsRUFBRSxXQUFXO0FBRTdCLHNCQUFJLE1BQU0sS0FBSyxPQUFPLENBQUMsRUFBRSxhQUFhO0FBR3RDLDJCQUFTLElBQUUsR0FBRyxJQUFFLElBQUksUUFBUSxLQUFLO0FBQy9CLHdCQUFJLFFBQVEsS0FBSyxPQUFPLENBQUMsRUFBRSxXQUFXLElBQUksQ0FBQyxDQUFDO0FBRTVDLHdCQUFJLFNBQVMsTUFBTSxPQUFPO0FBQ3hCLDRCQUFNLE1BQU0sU0FBUyxNQUFNLFVBQVU7QUFBQSxvQkFDdkM7QUFBQSxrQkFDRjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUVBLHFCQUFPO0FBQUEsWUFDVDtBQUVBLG1CQUFPLEtBQUs7QUFBQSxVQUNkO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLE1BQU0sU0FBUyxPQUFPO0FBQ3BCLGdCQUFJLE9BQU8sUUFBUUE7QUFHbkIsZ0JBQUksQ0FBQyxLQUFLLEtBQUs7QUFDYixnQ0FBa0I7QUFBQSxZQUNwQjtBQUVBLGlCQUFLLFNBQVM7QUFHZCxnQkFBSSxLQUFLLGVBQWU7QUFDdEIsbUJBQUssV0FBVyxLQUFLLGVBQWUsUUFBUSxJQUFJLEtBQUssU0FBU0EsUUFBTyxJQUFJLFdBQVc7QUFBQSxZQUN0RjtBQUdBLHFCQUFTLElBQUUsR0FBRyxJQUFFLEtBQUssT0FBTyxRQUFRLEtBQUs7QUFDdkMsa0JBQUksQ0FBQyxLQUFLLE9BQU8sQ0FBQyxFQUFFLFdBQVc7QUFFN0Isb0JBQUksTUFBTSxLQUFLLE9BQU8sQ0FBQyxFQUFFLGFBQWE7QUFHdEMseUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFDL0Isc0JBQUksUUFBUSxLQUFLLE9BQU8sQ0FBQyxFQUFFLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFNUMsc0JBQUksU0FBUyxNQUFNLE9BQU87QUFDeEIsMEJBQU0sTUFBTSxRQUFTLFFBQVMsT0FBTyxNQUFNO0FBQUEsa0JBQzdDO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS0EsTUFBTSxXQUFXO0FBQ2YsZ0JBQUksT0FBTyxRQUFRQTtBQUduQixxQkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLE9BQU8sUUFBUSxLQUFLO0FBQ3ZDLG1CQUFLLE9BQU8sQ0FBQyxFQUFFLEtBQUs7QUFBQSxZQUN0QjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxRQUFRLFdBQVc7QUFDakIsZ0JBQUksT0FBTyxRQUFRQTtBQUVuQixxQkFBUyxJQUFFLEtBQUssT0FBTyxTQUFPLEdBQUcsS0FBRyxHQUFHLEtBQUs7QUFDMUMsbUJBQUssT0FBTyxDQUFDLEVBQUUsT0FBTztBQUFBLFlBQ3hCO0FBR0EsZ0JBQUksS0FBSyxpQkFBaUIsS0FBSyxPQUFPLE9BQU8sS0FBSyxJQUFJLFVBQVUsYUFBYTtBQUMzRSxtQkFBSyxJQUFJLE1BQU07QUFDZixtQkFBSyxNQUFNO0FBQ1gsZ0NBQWtCO0FBQUEsWUFDcEI7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxRQUFRLFNBQVMsS0FBSztBQUNwQixvQkFBUSxRQUFRQSxTQUFRLFFBQVEsSUFBSSxRQUFRLE9BQU8sRUFBRSxDQUFDO0FBQUEsVUFDeEQ7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsUUFBUSxXQUFXO0FBQ2pCLGdCQUFJLE9BQU8sUUFBUUE7QUFHbkIsaUJBQUssUUFBUSxLQUFLLE1BQU0sS0FBSyxJQUFJLFNBQVMsY0FBYztBQUd4RCxpQkFBSyxhQUFhO0FBR2xCLGdCQUFJLENBQUMsS0FBSyxlQUFlO0FBRXZCLGtCQUFJLE9BQU8sVUFBVSxhQUFhO0FBQ2hDLG9CQUFJO0FBQ0Ysc0JBQUksT0FBTyxJQUFJLE1BQU07QUFHckIsc0JBQUksT0FBTyxLQUFLLHFCQUFxQixhQUFhO0FBQ2hELHlCQUFLLGdCQUFnQjtBQUFBLGtCQUN2QjtBQUFBLGdCQUNGLFNBQVEsR0FBRztBQUNULHVCQUFLLFVBQVU7QUFBQSxnQkFDakI7QUFBQSxjQUNGLE9BQU87QUFDTCxxQkFBSyxVQUFVO0FBQUEsY0FDakI7QUFBQSxZQUNGO0FBR0EsZ0JBQUk7QUFDRixrQkFBSSxPQUFPLElBQUksTUFBTTtBQUNyQixrQkFBSSxLQUFLLE9BQU87QUFDZCxxQkFBSyxVQUFVO0FBQUEsY0FDakI7QUFBQSxZQUNGLFNBQVMsR0FBRztBQUFBLFlBQUM7QUFHYixnQkFBSSxDQUFDLEtBQUssU0FBUztBQUNqQixtQkFBSyxhQUFhO0FBQUEsWUFDcEI7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsY0FBYyxXQUFXO0FBQ3ZCLGdCQUFJLE9BQU8sUUFBUUE7QUFDbkIsZ0JBQUksWUFBWTtBQUdoQixnQkFBSTtBQUNGLDBCQUFhLE9BQU8sVUFBVSxjQUFlLElBQUksTUFBTSxJQUFJO0FBQUEsWUFDN0QsU0FBUyxLQUFLO0FBQ1oscUJBQU87QUFBQSxZQUNUO0FBRUEsZ0JBQUksQ0FBQyxhQUFhLE9BQU8sVUFBVSxnQkFBZ0IsWUFBWTtBQUM3RCxxQkFBTztBQUFBLFlBQ1Q7QUFFQSxnQkFBSSxXQUFXLFVBQVUsWUFBWSxhQUFhLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFHdEUsZ0JBQUksS0FBSyxLQUFLLGFBQWEsS0FBSyxXQUFXLFlBQVk7QUFDdkQsZ0JBQUksYUFBYSxHQUFHLE1BQU0sYUFBYTtBQUN2QyxnQkFBSSxhQUFjLGNBQWMsU0FBUyxXQUFXLENBQUMsRUFBRSxNQUFNLEdBQUcsRUFBRSxDQUFDLEdBQUcsRUFBRSxJQUFJO0FBQzVFLGdCQUFJLGNBQWMsR0FBRyxRQUFRLFFBQVEsTUFBTSxNQUFNLEdBQUcsUUFBUSxRQUFRLE1BQU07QUFDMUUsZ0JBQUksZ0JBQWdCLEdBQUcsTUFBTSxpQkFBaUI7QUFDOUMsZ0JBQUksY0FBZSxlQUFlLGlCQUFpQixTQUFTLGNBQWMsQ0FBQyxHQUFHLEVBQUUsSUFBSTtBQUVwRixpQkFBSyxVQUFVO0FBQUEsY0FDYixLQUFLLENBQUMsRUFBRSxDQUFDLGVBQWUsWUFBWSxVQUFVLFlBQVksWUFBWSxFQUFFLFFBQVEsUUFBUSxFQUFFO0FBQUEsY0FDMUYsTUFBTSxDQUFDLENBQUM7QUFBQSxjQUNSLE1BQU0sQ0FBQyxDQUFDLFVBQVUsWUFBWSwwQkFBMEIsRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQzVFLEtBQUssQ0FBQyxDQUFDLFVBQVUsWUFBWSw0QkFBNEIsRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQzdFLEtBQUssQ0FBQyxDQUFDLFVBQVUsWUFBWSw0QkFBNEIsRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQzdFLEtBQUssQ0FBQyxFQUFFLFVBQVUsWUFBWSx1QkFBdUIsS0FBSyxVQUFVLFlBQVksV0FBVyxHQUFHLFFBQVEsUUFBUSxFQUFFO0FBQUEsY0FDaEgsS0FBSyxDQUFDLENBQUMsVUFBVSxZQUFZLFlBQVksRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQzdELEtBQUssQ0FBQyxDQUFDLFVBQVUsWUFBWSxjQUFjLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUMvRCxLQUFLLENBQUMsRUFBRSxVQUFVLFlBQVksY0FBYyxLQUFLLFVBQVUsWUFBWSxZQUFZLEtBQUssVUFBVSxZQUFZLFlBQVksR0FBRyxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQy9JLEtBQUssQ0FBQyxFQUFFLFVBQVUsWUFBWSxjQUFjLEtBQUssVUFBVSxZQUFZLFlBQVksS0FBSyxVQUFVLFlBQVksWUFBWSxHQUFHLFFBQVEsUUFBUSxFQUFFO0FBQUEsY0FDL0ksS0FBSyxDQUFDLEVBQUUsVUFBVSxZQUFZLGNBQWMsS0FBSyxVQUFVLFlBQVksWUFBWSxLQUFLLFVBQVUsWUFBWSxZQUFZLEdBQUcsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUMvSSxNQUFNLENBQUMsRUFBRSxDQUFDLGVBQWUsVUFBVSxZQUFZLDZCQUE2QixFQUFFLFFBQVEsUUFBUSxFQUFFO0FBQUEsY0FDaEcsTUFBTSxDQUFDLEVBQUUsQ0FBQyxlQUFlLFVBQVUsWUFBWSw2QkFBNkIsRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQ2hHLE9BQU8sQ0FBQyxDQUFDLFVBQVUsWUFBWSwwQkFBMEIsRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQzdFLE1BQU0sQ0FBQyxFQUFFLFVBQVUsWUFBWSxlQUFlLEtBQUssVUFBVSxZQUFZLGFBQWEsR0FBRyxRQUFRLFFBQVEsRUFBRTtBQUFBLFlBQzdHO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFRQSxjQUFjLFdBQVc7QUFDdkIsZ0JBQUksT0FBTyxRQUFRQTtBQUduQixnQkFBSSxLQUFLLGtCQUFrQixDQUFDLEtBQUssS0FBSztBQUNwQztBQUFBLFlBQ0Y7QUFFQSxpQkFBSyxpQkFBaUI7QUFDdEIsaUJBQUssYUFBYTtBQUtsQixnQkFBSSxDQUFDLEtBQUssbUJBQW1CLEtBQUssSUFBSSxlQUFlLE9BQU87QUFDMUQsbUJBQUssa0JBQWtCO0FBQ3ZCLG1CQUFLLE9BQU87QUFBQSxZQUNkO0FBSUEsaUJBQUssaUJBQWlCLEtBQUssSUFBSSxhQUFhLEdBQUcsR0FBRyxLQUFLO0FBS3ZELGdCQUFJLFNBQVMsU0FBUyxHQUFHO0FBT3ZCLHFCQUFPLEtBQUssZ0JBQWdCLFNBQVMsS0FBSyxlQUFlO0FBQ3ZELG9CQUFJO0FBQ0Ysc0JBQUksWUFBWSxJQUFJLE1BQU07QUFJMUIsNEJBQVUsWUFBWTtBQUd0Qix1QkFBSyxtQkFBbUIsU0FBUztBQUFBLGdCQUNuQyxTQUFTQyxJQUFHO0FBQ1YsdUJBQUssVUFBVTtBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBR0EsdUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxPQUFPLFFBQVEsS0FBSztBQUN2QyxvQkFBSSxDQUFDLEtBQUssT0FBTyxDQUFDLEVBQUUsV0FBVztBQUU3QixzQkFBSSxNQUFNLEtBQUssT0FBTyxDQUFDLEVBQUUsYUFBYTtBQUd0QywyQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUMvQix3QkFBSSxRQUFRLEtBQUssT0FBTyxDQUFDLEVBQUUsV0FBVyxJQUFJLENBQUMsQ0FBQztBQUU1Qyx3QkFBSSxTQUFTLE1BQU0sU0FBUyxDQUFDLE1BQU0sTUFBTSxXQUFXO0FBQ2xELDRCQUFNLE1BQU0sWUFBWTtBQUN4Qiw0QkFBTSxNQUFNLEtBQUs7QUFBQSxvQkFDbkI7QUFBQSxrQkFDRjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUdBLG1CQUFLLFlBQVk7QUFHakIsa0JBQUksU0FBUyxLQUFLLElBQUksbUJBQW1CO0FBQ3pDLHFCQUFPLFNBQVMsS0FBSztBQUNyQixxQkFBTyxRQUFRLEtBQUssSUFBSSxXQUFXO0FBR25DLGtCQUFJLE9BQU8sT0FBTyxVQUFVLGFBQWE7QUFDdkMsdUJBQU8sT0FBTyxDQUFDO0FBQUEsY0FDakIsT0FBTztBQUNMLHVCQUFPLE1BQU0sQ0FBQztBQUFBLGNBQ2hCO0FBR0Esa0JBQUksT0FBTyxLQUFLLElBQUksV0FBVyxZQUFZO0FBQ3pDLHFCQUFLLElBQUksT0FBTztBQUFBLGNBQ2xCO0FBR0EscUJBQU8sVUFBVSxXQUFXO0FBQzFCLHVCQUFPLFdBQVcsQ0FBQztBQUduQixxQkFBSyxpQkFBaUI7QUFHdEIseUJBQVMsb0JBQW9CLGNBQWMsUUFBUSxJQUFJO0FBQ3ZELHlCQUFTLG9CQUFvQixZQUFZLFFBQVEsSUFBSTtBQUNyRCx5QkFBUyxvQkFBb0IsU0FBUyxRQUFRLElBQUk7QUFDbEQseUJBQVMsb0JBQW9CLFdBQVcsUUFBUSxJQUFJO0FBR3BELHlCQUFTQyxLQUFFLEdBQUdBLEtBQUUsS0FBSyxPQUFPLFFBQVFBLE1BQUs7QUFDdkMsdUJBQUssT0FBT0EsRUFBQyxFQUFFLE1BQU0sUUFBUTtBQUFBLGdCQUMvQjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBR0EscUJBQVMsaUJBQWlCLGNBQWMsUUFBUSxJQUFJO0FBQ3BELHFCQUFTLGlCQUFpQixZQUFZLFFBQVEsSUFBSTtBQUNsRCxxQkFBUyxpQkFBaUIsU0FBUyxRQUFRLElBQUk7QUFDL0MscUJBQVMsaUJBQWlCLFdBQVcsUUFBUSxJQUFJO0FBRWpELG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLG1CQUFtQixXQUFXO0FBQzVCLGdCQUFJLE9BQU8sUUFBUUY7QUFHbkIsZ0JBQUksS0FBSyxnQkFBZ0IsUUFBUTtBQUMvQixxQkFBTyxLQUFLLGdCQUFnQixJQUFJO0FBQUEsWUFDbEM7QUFHQSxnQkFBSSxXQUFXLElBQUksTUFBTSxFQUFFLEtBQUs7QUFDaEMsZ0JBQUksWUFBWSxPQUFPLFlBQVksZ0JBQWdCLG9CQUFvQixXQUFXLE9BQU8sU0FBUyxTQUFTLGFBQWE7QUFDdEgsdUJBQVMsTUFBTSxXQUFXO0FBQ3hCLHdCQUFRLEtBQUssd0VBQXdFO0FBQUEsY0FDdkYsQ0FBQztBQUFBLFlBQ0g7QUFFQSxtQkFBTyxJQUFJLE1BQU07QUFBQSxVQUNuQjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxvQkFBb0IsU0FBUyxPQUFPO0FBQ2xDLGdCQUFJLE9BQU8sUUFBUUE7QUFHbkIsZ0JBQUksTUFBTSxXQUFXO0FBQ25CLG1CQUFLLGdCQUFnQixLQUFLLEtBQUs7QUFBQSxZQUNqQztBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLGNBQWMsV0FBVztBQUN2QixnQkFBSSxPQUFPO0FBRVgsZ0JBQUksQ0FBQyxLQUFLLGVBQWUsQ0FBQyxLQUFLLE9BQU8sT0FBTyxLQUFLLElBQUksWUFBWSxlQUFlLENBQUNBLFFBQU8sZUFBZTtBQUN0RztBQUFBLFlBQ0Y7QUFHQSxxQkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLE9BQU8sUUFBUSxLQUFLO0FBQ3ZDLGtCQUFJLEtBQUssT0FBTyxDQUFDLEVBQUUsV0FBVztBQUM1Qix5QkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLE9BQU8sQ0FBQyxFQUFFLFFBQVEsUUFBUSxLQUFLO0FBQ2xELHNCQUFJLENBQUMsS0FBSyxPQUFPLENBQUMsRUFBRSxRQUFRLENBQUMsRUFBRSxTQUFTO0FBQ3RDLDJCQUFPO0FBQUEsa0JBQ1Q7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBRUEsZ0JBQUksS0FBSyxlQUFlO0FBQ3RCLDJCQUFhLEtBQUssYUFBYTtBQUFBLFlBQ2pDO0FBR0EsaUJBQUssZ0JBQWdCLFdBQVcsV0FBVztBQUN6QyxrQkFBSSxDQUFDLEtBQUssYUFBYTtBQUNyQjtBQUFBLGNBQ0Y7QUFFQSxtQkFBSyxnQkFBZ0I7QUFDckIsbUJBQUssUUFBUTtBQUdiLGtCQUFJLG1CQUFtQixXQUFXO0FBQ2hDLHFCQUFLLFFBQVE7QUFFYixvQkFBSSxLQUFLLHFCQUFxQjtBQUM1Qix5QkFBTyxLQUFLO0FBQ1osdUJBQUssWUFBWTtBQUFBLGdCQUNuQjtBQUFBLGNBQ0Y7QUFJQSxtQkFBSyxJQUFJLFFBQVEsRUFBRSxLQUFLLGtCQUFrQixnQkFBZ0I7QUFBQSxZQUM1RCxHQUFHLEdBQUs7QUFFUixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsYUFBYSxXQUFXO0FBQ3RCLGdCQUFJLE9BQU87QUFFWCxnQkFBSSxDQUFDLEtBQUssT0FBTyxPQUFPLEtBQUssSUFBSSxXQUFXLGVBQWUsQ0FBQ0EsUUFBTyxlQUFlO0FBQ2hGO0FBQUEsWUFDRjtBQUVBLGdCQUFJLEtBQUssVUFBVSxhQUFhLEtBQUssSUFBSSxVQUFVLGlCQUFpQixLQUFLLGVBQWU7QUFDdEYsMkJBQWEsS0FBSyxhQUFhO0FBQy9CLG1CQUFLLGdCQUFnQjtBQUFBLFlBQ3ZCLFdBQVcsS0FBSyxVQUFVLGVBQWUsS0FBSyxVQUFVLGFBQWEsS0FBSyxJQUFJLFVBQVUsZUFBZTtBQUNyRyxtQkFBSyxJQUFJLE9BQU8sRUFBRSxLQUFLLFdBQVc7QUFDaEMscUJBQUssUUFBUTtBQUdiLHlCQUFTLElBQUUsR0FBRyxJQUFFLEtBQUssT0FBTyxRQUFRLEtBQUs7QUFDdkMsdUJBQUssT0FBTyxDQUFDLEVBQUUsTUFBTSxRQUFRO0FBQUEsZ0JBQy9CO0FBQUEsY0FDRixDQUFDO0FBRUQsa0JBQUksS0FBSyxlQUFlO0FBQ3RCLDZCQUFhLEtBQUssYUFBYTtBQUMvQixxQkFBSyxnQkFBZ0I7QUFBQSxjQUN2QjtBQUFBLFlBQ0YsV0FBVyxLQUFLLFVBQVUsY0FBYztBQUN0QyxtQkFBSyxzQkFBc0I7QUFBQSxZQUM3QjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBLFFBQ0Y7QUFHQSxZQUFJQSxVQUFTLElBQUlELGNBQWE7QUFTOUIsWUFBSUksUUFBTyxTQUFTLEdBQUc7QUFDckIsY0FBSSxPQUFPO0FBR1gsY0FBSSxDQUFDLEVBQUUsT0FBTyxFQUFFLElBQUksV0FBVyxHQUFHO0FBQ2hDLG9CQUFRLE1BQU0sNERBQTREO0FBQzFFO0FBQUEsVUFDRjtBQUVBLGVBQUssS0FBSyxDQUFDO0FBQUEsUUFDYjtBQUNBLFFBQUFBLE1BQUssWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1mLE1BQU0sU0FBUyxHQUFHO0FBQ2hCLGdCQUFJLE9BQU87QUFHWCxnQkFBSSxDQUFDSCxRQUFPLEtBQUs7QUFDZixnQ0FBa0I7QUFBQSxZQUNwQjtBQUdBLGlCQUFLLFlBQVksRUFBRSxZQUFZO0FBQy9CLGlCQUFLLFVBQVcsT0FBTyxFQUFFLFdBQVcsV0FBWSxFQUFFLFNBQVMsQ0FBQyxFQUFFLE1BQU07QUFDcEUsaUJBQUssU0FBUyxFQUFFLFNBQVM7QUFDekIsaUJBQUssU0FBUyxFQUFFLFFBQVE7QUFDeEIsaUJBQUssUUFBUSxFQUFFLFFBQVE7QUFDdkIsaUJBQUssUUFBUSxFQUFFLFFBQVE7QUFDdkIsaUJBQUssV0FBWSxPQUFPLEVBQUUsWUFBWSxhQUFhLEVBQUUsWUFBWSxhQUFjLEVBQUUsVUFBVTtBQUMzRixpQkFBSyxRQUFRLEVBQUUsUUFBUTtBQUN2QixpQkFBSyxVQUFVLEVBQUUsVUFBVSxDQUFDO0FBQzVCLGlCQUFLLE9BQVEsT0FBTyxFQUFFLFFBQVEsV0FBWSxFQUFFLE1BQU0sQ0FBQyxFQUFFLEdBQUc7QUFDeEQsaUJBQUssVUFBVSxFQUFFLFdBQVcsU0FBWSxFQUFFLFNBQVM7QUFDbkQsaUJBQUssT0FBTztBQUFBLGNBQ1YsUUFBUSxFQUFFLE9BQU8sRUFBRSxJQUFJLFNBQVMsRUFBRSxJQUFJLFNBQVM7QUFBQSxjQUMvQyxTQUFTLEVBQUUsT0FBTyxFQUFFLElBQUksVUFBVSxFQUFFLElBQUksVUFBVTtBQUFBLGNBQ2xELGlCQUFpQixFQUFFLE9BQU8sRUFBRSxJQUFJLGtCQUFrQixFQUFFLElBQUksa0JBQWtCO0FBQUEsWUFDNUU7QUFHQSxpQkFBSyxZQUFZO0FBQ2pCLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVLENBQUM7QUFDaEIsaUJBQUssYUFBYSxDQUFDO0FBQ25CLGlCQUFLLFNBQVMsQ0FBQztBQUNmLGlCQUFLLFlBQVk7QUFHakIsaUJBQUssU0FBUyxFQUFFLFFBQVEsQ0FBQyxFQUFDLElBQUksRUFBRSxNQUFLLENBQUMsSUFBSSxDQUFDO0FBQzNDLGlCQUFLLFVBQVUsRUFBRSxTQUFTLENBQUMsRUFBQyxJQUFJLEVBQUUsT0FBTSxDQUFDLElBQUksQ0FBQztBQUM5QyxpQkFBSyxVQUFVLEVBQUUsU0FBUyxDQUFDLEVBQUMsSUFBSSxFQUFFLE9BQU0sQ0FBQyxJQUFJLENBQUM7QUFDOUMsaUJBQUssZUFBZSxFQUFFLGNBQWMsQ0FBQyxFQUFDLElBQUksRUFBRSxZQUFXLENBQUMsSUFBSSxDQUFDO0FBQzdELGlCQUFLLGVBQWUsRUFBRSxjQUFjLENBQUMsRUFBQyxJQUFJLEVBQUUsWUFBVyxDQUFDLElBQUksQ0FBQztBQUM3RCxpQkFBSyxXQUFXLEVBQUUsVUFBVSxDQUFDLEVBQUMsSUFBSSxFQUFFLFFBQU8sQ0FBQyxJQUFJLENBQUM7QUFDakQsaUJBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFDO0FBQzlDLGlCQUFLLFVBQVUsRUFBRSxTQUFTLENBQUMsRUFBQyxJQUFJLEVBQUUsT0FBTSxDQUFDLElBQUksQ0FBQztBQUM5QyxpQkFBSyxVQUFVLEVBQUUsU0FBUyxDQUFDLEVBQUMsSUFBSSxFQUFFLE9BQU0sQ0FBQyxJQUFJLENBQUM7QUFDOUMsaUJBQUssWUFBWSxFQUFFLFdBQVcsQ0FBQyxFQUFDLElBQUksRUFBRSxTQUFRLENBQUMsSUFBSSxDQUFDO0FBQ3BELGlCQUFLLFVBQVUsRUFBRSxTQUFTLENBQUMsRUFBQyxJQUFJLEVBQUUsT0FBTSxDQUFDLElBQUksQ0FBQztBQUM5QyxpQkFBSyxVQUFVLEVBQUUsU0FBUyxDQUFDLEVBQUMsSUFBSSxFQUFFLE9BQU0sQ0FBQyxJQUFJLENBQUM7QUFDOUMsaUJBQUssWUFBWSxFQUFFLFdBQVcsQ0FBQyxFQUFDLElBQUksRUFBRSxTQUFRLENBQUMsSUFBSSxDQUFDO0FBQ3BELGlCQUFLLFlBQVksQ0FBQztBQUdsQixpQkFBSyxZQUFZQSxRQUFPLGlCQUFpQixDQUFDLEtBQUs7QUFHL0MsZ0JBQUksT0FBT0EsUUFBTyxRQUFRLGVBQWVBLFFBQU8sT0FBT0EsUUFBTyxZQUFZO0FBQ3hFLGNBQUFBLFFBQU8sYUFBYTtBQUFBLFlBQ3RCO0FBR0EsWUFBQUEsUUFBTyxPQUFPLEtBQUssSUFBSTtBQUd2QixnQkFBSSxLQUFLLFdBQVc7QUFDbEIsbUJBQUssT0FBTyxLQUFLO0FBQUEsZ0JBQ2YsT0FBTztBQUFBLGdCQUNQLFFBQVEsV0FBVztBQUNqQix1QkFBSyxLQUFLO0FBQUEsZ0JBQ1o7QUFBQSxjQUNGLENBQUM7QUFBQSxZQUNIO0FBR0EsZ0JBQUksS0FBSyxZQUFZLEtBQUssYUFBYSxRQUFRO0FBQzdDLG1CQUFLLEtBQUs7QUFBQSxZQUNaO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxNQUFNO0FBR1YsZ0JBQUlBLFFBQU8sU0FBUztBQUNsQixtQkFBSyxNQUFNLGFBQWEsTUFBTSxtQkFBbUI7QUFDakQ7QUFBQSxZQUNGO0FBR0EsZ0JBQUksT0FBTyxLQUFLLFNBQVMsVUFBVTtBQUNqQyxtQkFBSyxPQUFPLENBQUMsS0FBSyxJQUFJO0FBQUEsWUFDeEI7QUFHQSxxQkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLEtBQUssUUFBUSxLQUFLO0FBQ3JDLGtCQUFJLEtBQUs7QUFFVCxrQkFBSSxLQUFLLFdBQVcsS0FBSyxRQUFRLENBQUMsR0FBRztBQUVuQyxzQkFBTSxLQUFLLFFBQVEsQ0FBQztBQUFBLGNBQ3RCLE9BQU87QUFFTCxzQkFBTSxLQUFLLEtBQUssQ0FBQztBQUNqQixvQkFBSSxPQUFPLFFBQVEsVUFBVTtBQUMzQix1QkFBSyxNQUFNLGFBQWEsTUFBTSx3REFBd0Q7QUFDdEY7QUFBQSxnQkFDRjtBQUdBLHNCQUFNLDBCQUEwQixLQUFLLEdBQUc7QUFDeEMsb0JBQUksQ0FBQyxLQUFLO0FBQ1Isd0JBQU0sYUFBYSxLQUFLLElBQUksTUFBTSxLQUFLLENBQUMsRUFBRSxDQUFDLENBQUM7QUFBQSxnQkFDOUM7QUFFQSxvQkFBSSxLQUFLO0FBQ1Asd0JBQU0sSUFBSSxDQUFDLEVBQUUsWUFBWTtBQUFBLGdCQUMzQjtBQUFBLGNBQ0Y7QUFHQSxrQkFBSSxDQUFDLEtBQUs7QUFDUix3QkFBUSxLQUFLLDRGQUE0RjtBQUFBLGNBQzNHO0FBR0Esa0JBQUksT0FBT0EsUUFBTyxPQUFPLEdBQUcsR0FBRztBQUM3QixzQkFBTSxLQUFLLEtBQUssQ0FBQztBQUNqQjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBRUEsZ0JBQUksQ0FBQyxLQUFLO0FBQ1IsbUJBQUssTUFBTSxhQUFhLE1BQU0sOENBQThDO0FBQzVFO0FBQUEsWUFDRjtBQUVBLGlCQUFLLE9BQU87QUFDWixpQkFBSyxTQUFTO0FBSWQsZ0JBQUksT0FBTyxTQUFTLGFBQWEsWUFBWSxJQUFJLE1BQU0sR0FBRyxDQUFDLE1BQU0sU0FBUztBQUN4RSxtQkFBSyxTQUFTO0FBQ2QsbUJBQUssWUFBWTtBQUFBLFlBQ25CO0FBR0EsZ0JBQUlJLE9BQU0sSUFBSTtBQUdkLGdCQUFJLEtBQUssV0FBVztBQUNsQix5QkFBVyxJQUFJO0FBQUEsWUFDakI7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVFBLE1BQU0sU0FBUyxRQUFRLFVBQVU7QUFDL0IsZ0JBQUksT0FBTztBQUNYLGdCQUFJLEtBQUs7QUFHVCxnQkFBSSxPQUFPLFdBQVcsVUFBVTtBQUM5QixtQkFBSztBQUNMLHVCQUFTO0FBQUEsWUFDWCxXQUFXLE9BQU8sV0FBVyxZQUFZLEtBQUssV0FBVyxZQUFZLENBQUMsS0FBSyxRQUFRLE1BQU0sR0FBRztBQUUxRixxQkFBTztBQUFBLFlBQ1QsV0FBVyxPQUFPLFdBQVcsYUFBYTtBQUV4Qyx1QkFBUztBQUlULGtCQUFJLENBQUMsS0FBSyxXQUFXO0FBQ25CLG9CQUFJLE1BQU07QUFDVix5QkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLFFBQVEsUUFBUSxLQUFLO0FBQ3hDLHNCQUFJLEtBQUssUUFBUSxDQUFDLEVBQUUsV0FBVyxDQUFDLEtBQUssUUFBUSxDQUFDLEVBQUUsUUFBUTtBQUN0RDtBQUNBLHlCQUFLLEtBQUssUUFBUSxDQUFDLEVBQUU7QUFBQSxrQkFDdkI7QUFBQSxnQkFDRjtBQUVBLG9CQUFJLFFBQVEsR0FBRztBQUNiLDJCQUFTO0FBQUEsZ0JBQ1gsT0FBTztBQUNMLHVCQUFLO0FBQUEsZ0JBQ1A7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUdBLGdCQUFJLFFBQVEsS0FBSyxLQUFLLFdBQVcsRUFBRSxJQUFJLEtBQUssZUFBZTtBQUczRCxnQkFBSSxDQUFDLE9BQU87QUFDVixxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFBSSxNQUFNLENBQUMsUUFBUTtBQUNqQix1QkFBUyxNQUFNLFdBQVc7QUFBQSxZQUM1QjtBQUtBLGdCQUFJLEtBQUssV0FBVyxVQUFVO0FBRTVCLG9CQUFNLFVBQVU7QUFHaEIsb0JBQU0sU0FBUztBQUdmLGtCQUFJLFVBQVUsTUFBTTtBQUNwQixtQkFBSyxPQUFPLEtBQUs7QUFBQSxnQkFDZixPQUFPO0FBQUEsZ0JBQ1AsUUFBUSxXQUFXO0FBQ2pCLHVCQUFLLEtBQUssT0FBTztBQUFBLGdCQUNuQjtBQUFBLGNBQ0YsQ0FBQztBQUVELHFCQUFPO0FBQUEsWUFDVDtBQUdBLGdCQUFJLE1BQU0sQ0FBQyxNQUFNLFNBQVM7QUFFeEIsa0JBQUksQ0FBQyxVQUFVO0FBQ2IscUJBQUssV0FBVyxNQUFNO0FBQUEsY0FDeEI7QUFFQSxxQkFBTyxNQUFNO0FBQUEsWUFDZjtBQUdBLGdCQUFJLEtBQUssV0FBVztBQUNsQixjQUFBSixRQUFPLFlBQVk7QUFBQSxZQUNyQjtBQUdBLGdCQUFJLE9BQU8sS0FBSyxJQUFJLEdBQUcsTUFBTSxRQUFRLElBQUksTUFBTSxRQUFRLEtBQUssUUFBUSxNQUFNLEVBQUUsQ0FBQyxJQUFJLEdBQUk7QUFDckYsZ0JBQUksV0FBVyxLQUFLLElBQUksSUFBSyxLQUFLLFFBQVEsTUFBTSxFQUFFLENBQUMsSUFBSSxLQUFLLFFBQVEsTUFBTSxFQUFFLENBQUMsS0FBSyxNQUFRLElBQUk7QUFDOUYsZ0JBQUksVUFBVyxXQUFXLE1BQVEsS0FBSyxJQUFJLE1BQU0sS0FBSztBQUN0RCxnQkFBSSxRQUFRLEtBQUssUUFBUSxNQUFNLEVBQUUsQ0FBQyxJQUFJO0FBQ3RDLGdCQUFJLFFBQVEsS0FBSyxRQUFRLE1BQU0sRUFBRSxDQUFDLElBQUksS0FBSyxRQUFRLE1BQU0sRUFBRSxDQUFDLEtBQUs7QUFDakUsa0JBQU0sVUFBVTtBQUloQixrQkFBTSxTQUFTO0FBR2YsZ0JBQUksWUFBWSxXQUFXO0FBQ3pCLG9CQUFNLFVBQVU7QUFDaEIsb0JBQU0sUUFBUTtBQUNkLG9CQUFNLFNBQVM7QUFDZixvQkFBTSxRQUFRO0FBQ2Qsb0JBQU0sUUFBUSxDQUFDLEVBQUUsTUFBTSxTQUFTLEtBQUssUUFBUSxNQUFNLEVBQUUsQ0FBQztBQUFBLFlBQ3hEO0FBR0EsZ0JBQUksUUFBUSxNQUFNO0FBQ2hCLG1CQUFLLE9BQU8sS0FBSztBQUNqQjtBQUFBLFlBQ0Y7QUFHQSxnQkFBSSxPQUFPLE1BQU07QUFDakIsZ0JBQUksS0FBSyxXQUFXO0FBRWxCLGtCQUFJLGVBQWUsV0FBVztBQUM1QixxQkFBSyxZQUFZO0FBQ2pCLDBCQUFVO0FBQ1YscUJBQUssZUFBZSxLQUFLO0FBR3pCLG9CQUFJLE1BQU8sTUFBTSxVQUFVLEtBQUssU0FBVSxJQUFJLE1BQU07QUFDcEQscUJBQUssS0FBSyxlQUFlLEtBQUtBLFFBQU8sSUFBSSxXQUFXO0FBQ3BELHNCQUFNLGFBQWFBLFFBQU8sSUFBSTtBQUc5QixvQkFBSSxPQUFPLEtBQUssYUFBYSxVQUFVLGFBQWE7QUFDbEQsd0JBQU0sUUFBUSxLQUFLLGFBQWEsWUFBWSxHQUFHLE1BQU0sS0FBSyxJQUFJLEtBQUssYUFBYSxZQUFZLEdBQUcsTUFBTSxRQUFRO0FBQUEsZ0JBQy9HLE9BQU87QUFDTCx3QkFBTSxRQUFRLEtBQUssYUFBYSxNQUFNLEdBQUcsTUFBTSxLQUFLLElBQUksS0FBSyxhQUFhLE1BQU0sR0FBRyxNQUFNLFFBQVE7QUFBQSxnQkFDbkc7QUFHQSxvQkFBSSxZQUFZLFVBQVU7QUFDeEIsdUJBQUssV0FBVyxNQUFNLEdBQUcsSUFBSSxXQUFXLEtBQUssT0FBTyxLQUFLLE1BQU0sS0FBSyxHQUFHLE9BQU87QUFBQSxnQkFDaEY7QUFFQSxvQkFBSSxDQUFDLFVBQVU7QUFDYiw2QkFBVyxXQUFXO0FBQ3BCLHlCQUFLLE1BQU0sUUFBUSxNQUFNLEdBQUc7QUFDNUIseUJBQUssV0FBVztBQUFBLGtCQUNsQixHQUFHLENBQUM7QUFBQSxnQkFDTjtBQUFBLGNBQ0Y7QUFFQSxrQkFBSUEsUUFBTyxVQUFVLGFBQWFBLFFBQU8sSUFBSSxVQUFVLGVBQWU7QUFDcEUsNkJBQWE7QUFBQSxjQUNmLE9BQU87QUFDTCxxQkFBSyxZQUFZO0FBR2pCLHFCQUFLLEtBQUssVUFBVSxZQUFZO0FBR2hDLHFCQUFLLFlBQVksTUFBTSxHQUFHO0FBQUEsY0FDNUI7QUFBQSxZQUNGLE9BQU87QUFFTCxrQkFBSSxZQUFZLFdBQVc7QUFDekIscUJBQUssY0FBYztBQUNuQixxQkFBSyxRQUFRLE1BQU0sVUFBVSxLQUFLLFVBQVVBLFFBQU8sVUFBVSxLQUFLO0FBQ2xFLHFCQUFLLFNBQVMsTUFBTSxVQUFVQSxRQUFPLE9BQU87QUFDNUMscUJBQUssZUFBZSxNQUFNO0FBRzFCLG9CQUFJO0FBQ0Ysc0JBQUksT0FBTyxLQUFLLEtBQUs7QUFHckIsc0JBQUksUUFBUSxPQUFPLFlBQVksZ0JBQWdCLGdCQUFnQixXQUFXLE9BQU8sS0FBSyxTQUFTLGFBQWE7QUFFMUcseUJBQUssWUFBWTtBQUdqQiw4QkFBVTtBQUdWLHlCQUNHLEtBQUssV0FBVztBQUNmLDJCQUFLLFlBQVk7QUFDakIsMkJBQUssWUFBWTtBQUNqQiwwQkFBSSxDQUFDLFVBQVU7QUFDYiw2QkFBSyxNQUFNLFFBQVEsTUFBTSxHQUFHO0FBQUEsc0JBQzlCLE9BQU87QUFDTCw2QkFBSyxXQUFXO0FBQUEsc0JBQ2xCO0FBQUEsb0JBQ0YsQ0FBQyxFQUNBLE1BQU0sV0FBVztBQUNoQiwyQkFBSyxZQUFZO0FBQ2pCLDJCQUFLLE1BQU0sYUFBYSxNQUFNLEtBQUssNklBQytDO0FBR2xGLDRCQUFNLFNBQVM7QUFDZiw0QkFBTSxVQUFVO0FBQUEsb0JBQ2xCLENBQUM7QUFBQSxrQkFDTCxXQUFXLENBQUMsVUFBVTtBQUNwQix5QkFBSyxZQUFZO0FBQ2pCLDhCQUFVO0FBQ1YseUJBQUssTUFBTSxRQUFRLE1BQU0sR0FBRztBQUFBLGtCQUM5QjtBQUdBLHVCQUFLLGVBQWUsTUFBTTtBQUcxQixzQkFBSSxLQUFLLFFBQVE7QUFDZix5QkFBSyxNQUFNLGFBQWEsTUFBTSxLQUFLLDZJQUMrQztBQUNsRjtBQUFBLGtCQUNGO0FBR0Esc0JBQUksV0FBVyxlQUFlLE1BQU0sT0FBTztBQUN6Qyx5QkFBSyxXQUFXLE1BQU0sR0FBRyxJQUFJLFdBQVcsS0FBSyxPQUFPLEtBQUssTUFBTSxLQUFLLEdBQUcsT0FBTztBQUFBLGtCQUNoRixPQUFPO0FBQ0wseUJBQUssV0FBVyxNQUFNLEdBQUcsSUFBSSxXQUFXO0FBRXRDLDJCQUFLLE9BQU8sS0FBSztBQUdqQiwyQkFBSyxvQkFBb0IsU0FBUyxLQUFLLFdBQVcsTUFBTSxHQUFHLEdBQUcsS0FBSztBQUFBLG9CQUNyRTtBQUNBLHlCQUFLLGlCQUFpQixTQUFTLEtBQUssV0FBVyxNQUFNLEdBQUcsR0FBRyxLQUFLO0FBQUEsa0JBQ2xFO0FBQUEsZ0JBQ0YsU0FBUyxLQUFLO0FBQ1osdUJBQUssTUFBTSxhQUFhLE1BQU0sS0FBSyxHQUFHO0FBQUEsZ0JBQ3hDO0FBQUEsY0FDRjtBQUdBLGtCQUFJLEtBQUssUUFBUSwwRkFBMEY7QUFDekcscUJBQUssTUFBTSxLQUFLO0FBQ2hCLHFCQUFLLEtBQUs7QUFBQSxjQUNaO0FBR0Esa0JBQUkscUJBQXNCLFVBQVUsT0FBTyxVQUFZLENBQUMsS0FBSyxjQUFjQSxRQUFPLFdBQVc7QUFDN0Ysa0JBQUksS0FBSyxjQUFjLEtBQUssb0JBQW9CO0FBQzlDLDBCQUFVO0FBQUEsY0FDWixPQUFPO0FBQ0wscUJBQUssWUFBWTtBQUNqQixxQkFBSyxTQUFTO0FBRWQsb0JBQUksV0FBVyxXQUFXO0FBQ3hCLHVCQUFLLFNBQVM7QUFHZCw0QkFBVTtBQUdWLHVCQUFLLG9CQUFvQkEsUUFBTyxlQUFlLFVBQVUsS0FBSztBQUFBLGdCQUNoRTtBQUNBLHFCQUFLLGlCQUFpQkEsUUFBTyxlQUFlLFVBQVUsS0FBSztBQUczRCxxQkFBSyxZQUFZLE1BQU0sR0FBRztBQUFBLGNBQzVCO0FBQUEsWUFDRjtBQUVBLG1CQUFPLE1BQU07QUFBQSxVQUNmO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsT0FBTyxTQUFTLElBQUk7QUFDbEIsZ0JBQUksT0FBTztBQUdYLGdCQUFJLEtBQUssV0FBVyxZQUFZLEtBQUssV0FBVztBQUM5QyxtQkFBSyxPQUFPLEtBQUs7QUFBQSxnQkFDZixPQUFPO0FBQUEsZ0JBQ1AsUUFBUSxXQUFXO0FBQ2pCLHVCQUFLLE1BQU0sRUFBRTtBQUFBLGdCQUNmO0FBQUEsY0FDRixDQUFDO0FBRUQscUJBQU87QUFBQSxZQUNUO0FBR0EsZ0JBQUksTUFBTSxLQUFLLGFBQWEsRUFBRTtBQUU5QixxQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUUvQixtQkFBSyxZQUFZLElBQUksQ0FBQyxDQUFDO0FBR3ZCLGtCQUFJLFFBQVEsS0FBSyxXQUFXLElBQUksQ0FBQyxDQUFDO0FBRWxDLGtCQUFJLFNBQVMsQ0FBQyxNQUFNLFNBQVM7QUFFM0Isc0JBQU0sUUFBUSxLQUFLLEtBQUssSUFBSSxDQUFDLENBQUM7QUFDOUIsc0JBQU0sWUFBWTtBQUNsQixzQkFBTSxVQUFVO0FBR2hCLHFCQUFLLFVBQVUsSUFBSSxDQUFDLENBQUM7QUFFckIsb0JBQUksTUFBTSxPQUFPO0FBQ2Ysc0JBQUksS0FBSyxXQUFXO0FBRWxCLHdCQUFJLENBQUMsTUFBTSxNQUFNLGNBQWM7QUFDN0I7QUFBQSxvQkFDRjtBQUVBLHdCQUFJLE9BQU8sTUFBTSxNQUFNLGFBQWEsU0FBUyxhQUFhO0FBQ3hELDRCQUFNLE1BQU0sYUFBYSxRQUFRLENBQUM7QUFBQSxvQkFDcEMsT0FBTztBQUNMLDRCQUFNLE1BQU0sYUFBYSxLQUFLLENBQUM7QUFBQSxvQkFDakM7QUFHQSx5QkFBSyxhQUFhLE1BQU0sS0FBSztBQUFBLGtCQUMvQixXQUFXLENBQUMsTUFBTSxNQUFNLE1BQU0sUUFBUSxLQUFLLE1BQU0sTUFBTSxhQUFhLFVBQVU7QUFDNUUsMEJBQU0sTUFBTSxNQUFNO0FBQUEsa0JBQ3BCO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBR0Esa0JBQUksQ0FBQyxVQUFVLENBQUMsR0FBRztBQUNqQixxQkFBSyxNQUFNLFNBQVMsUUFBUSxNQUFNLE1BQU0sSUFBSTtBQUFBLGNBQzlDO0FBQUEsWUFDRjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBUUEsTUFBTSxTQUFTLElBQUksVUFBVTtBQUMzQixnQkFBSSxPQUFPO0FBR1gsZ0JBQUksS0FBSyxXQUFXLFlBQVksS0FBSyxXQUFXO0FBQzlDLG1CQUFLLE9BQU8sS0FBSztBQUFBLGdCQUNmLE9BQU87QUFBQSxnQkFDUCxRQUFRLFdBQVc7QUFDakIsdUJBQUssS0FBSyxFQUFFO0FBQUEsZ0JBQ2Q7QUFBQSxjQUNGLENBQUM7QUFFRCxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFBSSxNQUFNLEtBQUssYUFBYSxFQUFFO0FBRTlCLHFCQUFTLElBQUUsR0FBRyxJQUFFLElBQUksUUFBUSxLQUFLO0FBRS9CLG1CQUFLLFlBQVksSUFBSSxDQUFDLENBQUM7QUFHdkIsa0JBQUksUUFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFbEMsa0JBQUksT0FBTztBQUVULHNCQUFNLFFBQVEsTUFBTSxVQUFVO0FBQzlCLHNCQUFNLFlBQVk7QUFDbEIsc0JBQU0sVUFBVTtBQUNoQixzQkFBTSxTQUFTO0FBR2YscUJBQUssVUFBVSxJQUFJLENBQUMsQ0FBQztBQUVyQixvQkFBSSxNQUFNLE9BQU87QUFDZixzQkFBSSxLQUFLLFdBQVc7QUFFbEIsd0JBQUksTUFBTSxNQUFNLGNBQWM7QUFDNUIsMEJBQUksT0FBTyxNQUFNLE1BQU0sYUFBYSxTQUFTLGFBQWE7QUFDeEQsOEJBQU0sTUFBTSxhQUFhLFFBQVEsQ0FBQztBQUFBLHNCQUNwQyxPQUFPO0FBQ0wsOEJBQU0sTUFBTSxhQUFhLEtBQUssQ0FBQztBQUFBLHNCQUNqQztBQUdBLDJCQUFLLGFBQWEsTUFBTSxLQUFLO0FBQUEsb0JBQy9CO0FBQUEsa0JBQ0YsV0FBVyxDQUFDLE1BQU0sTUFBTSxNQUFNLFFBQVEsS0FBSyxNQUFNLE1BQU0sYUFBYSxVQUFVO0FBQzVFLDBCQUFNLE1BQU0sY0FBYyxNQUFNLFVBQVU7QUFDMUMsMEJBQU0sTUFBTSxNQUFNO0FBR2xCLHdCQUFJLE1BQU0sTUFBTSxhQUFhLFVBQVU7QUFDckMsMkJBQUssWUFBWSxNQUFNLEtBQUs7QUFBQSxvQkFDOUI7QUFBQSxrQkFDRjtBQUFBLGdCQUNGO0FBRUEsb0JBQUksQ0FBQyxVQUFVO0FBQ2IsdUJBQUssTUFBTSxRQUFRLE1BQU0sR0FBRztBQUFBLGdCQUM5QjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFRQSxNQUFNLFNBQVMsT0FBTyxJQUFJO0FBQ3hCLGdCQUFJLE9BQU87QUFHWCxnQkFBSSxLQUFLLFdBQVcsWUFBVyxLQUFLLFdBQVc7QUFDN0MsbUJBQUssT0FBTyxLQUFLO0FBQUEsZ0JBQ2YsT0FBTztBQUFBLGdCQUNQLFFBQVEsV0FBVztBQUNqQix1QkFBSyxLQUFLLE9BQU8sRUFBRTtBQUFBLGdCQUNyQjtBQUFBLGNBQ0YsQ0FBQztBQUVELHFCQUFPO0FBQUEsWUFDVDtBQUdBLGdCQUFJLE9BQU8sT0FBTyxhQUFhO0FBQzdCLGtCQUFJLE9BQU8sVUFBVSxXQUFXO0FBQzlCLHFCQUFLLFNBQVM7QUFBQSxjQUNoQixPQUFPO0FBQ0wsdUJBQU8sS0FBSztBQUFBLGNBQ2Q7QUFBQSxZQUNGO0FBR0EsZ0JBQUksTUFBTSxLQUFLLGFBQWEsRUFBRTtBQUU5QixxQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUUvQixrQkFBSSxRQUFRLEtBQUssV0FBVyxJQUFJLENBQUMsQ0FBQztBQUVsQyxrQkFBSSxPQUFPO0FBQ1Qsc0JBQU0sU0FBUztBQUdmLG9CQUFJLE1BQU0sV0FBVztBQUNuQix1QkFBSyxVQUFVLE1BQU0sR0FBRztBQUFBLGdCQUMxQjtBQUVBLG9CQUFJLEtBQUssYUFBYSxNQUFNLE9BQU87QUFDakMsd0JBQU0sTUFBTSxLQUFLLGVBQWUsUUFBUSxJQUFJLE1BQU0sU0FBU0EsUUFBTyxJQUFJLFdBQVc7QUFBQSxnQkFDbkYsV0FBVyxNQUFNLE9BQU87QUFDdEIsd0JBQU0sTUFBTSxRQUFRQSxRQUFPLFNBQVMsT0FBTztBQUFBLGdCQUM3QztBQUVBLHFCQUFLLE1BQU0sUUFBUSxNQUFNLEdBQUc7QUFBQSxjQUM5QjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFVQSxRQUFRLFdBQVc7QUFDakIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxLQUFLO0FBR1QsZ0JBQUksS0FBSyxXQUFXLEdBQUc7QUFFckIscUJBQU8sS0FBSztBQUFBLFlBQ2QsV0FBVyxLQUFLLFdBQVcsS0FBSyxLQUFLLFdBQVcsS0FBSyxPQUFPLEtBQUssQ0FBQyxNQUFNLGFBQWE7QUFFbkYsa0JBQUksTUFBTSxLQUFLLGFBQWE7QUFDNUIsa0JBQUksUUFBUSxJQUFJLFFBQVEsS0FBSyxDQUFDLENBQUM7QUFDL0Isa0JBQUksU0FBUyxHQUFHO0FBQ2QscUJBQUssU0FBUyxLQUFLLENBQUMsR0FBRyxFQUFFO0FBQUEsY0FDM0IsT0FBTztBQUNMLHNCQUFNLFdBQVcsS0FBSyxDQUFDLENBQUM7QUFBQSxjQUMxQjtBQUFBLFlBQ0YsV0FBVyxLQUFLLFVBQVUsR0FBRztBQUMzQixvQkFBTSxXQUFXLEtBQUssQ0FBQyxDQUFDO0FBQ3hCLG1CQUFLLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRTtBQUFBLFlBQzNCO0FBR0EsZ0JBQUk7QUFDSixnQkFBSSxPQUFPLFFBQVEsZUFBZSxPQUFPLEtBQUssT0FBTyxHQUFHO0FBRXRELGtCQUFJLEtBQUssV0FBVyxZQUFXLEtBQUssV0FBVztBQUM3QyxxQkFBSyxPQUFPLEtBQUs7QUFBQSxrQkFDZixPQUFPO0FBQUEsa0JBQ1AsUUFBUSxXQUFXO0FBQ2pCLHlCQUFLLE9BQU8sTUFBTSxNQUFNLElBQUk7QUFBQSxrQkFDOUI7QUFBQSxnQkFDRixDQUFDO0FBRUQsdUJBQU87QUFBQSxjQUNUO0FBR0Esa0JBQUksT0FBTyxPQUFPLGFBQWE7QUFDN0IscUJBQUssVUFBVTtBQUFBLGNBQ2pCO0FBR0EsbUJBQUssS0FBSyxhQUFhLEVBQUU7QUFDekIsdUJBQVMsSUFBRSxHQUFHLElBQUUsR0FBRyxRQUFRLEtBQUs7QUFFOUIsd0JBQVEsS0FBSyxXQUFXLEdBQUcsQ0FBQyxDQUFDO0FBRTdCLG9CQUFJLE9BQU87QUFDVCx3QkFBTSxVQUFVO0FBR2hCLHNCQUFJLENBQUMsS0FBSyxDQUFDLEdBQUc7QUFDWix5QkFBSyxVQUFVLEdBQUcsQ0FBQyxDQUFDO0FBQUEsa0JBQ3RCO0FBRUEsc0JBQUksS0FBSyxhQUFhLE1BQU0sU0FBUyxDQUFDLE1BQU0sUUFBUTtBQUNsRCwwQkFBTSxNQUFNLEtBQUssZUFBZSxLQUFLQSxRQUFPLElBQUksV0FBVztBQUFBLGtCQUM3RCxXQUFXLE1BQU0sU0FBUyxDQUFDLE1BQU0sUUFBUTtBQUN2QywwQkFBTSxNQUFNLFNBQVMsTUFBTUEsUUFBTyxPQUFPO0FBQUEsa0JBQzNDO0FBRUEsdUJBQUssTUFBTSxVQUFVLE1BQU0sR0FBRztBQUFBLGdCQUNoQztBQUFBLGNBQ0Y7QUFBQSxZQUNGLE9BQU87QUFDTCxzQkFBUSxLQUFLLEtBQUssV0FBVyxFQUFFLElBQUksS0FBSyxRQUFRLENBQUM7QUFDakQscUJBQU8sUUFBUSxNQUFNLFVBQVU7QUFBQSxZQUNqQztBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVVBLE1BQU0sU0FBUyxNQUFNLElBQUksS0FBSyxJQUFJO0FBQ2hDLGdCQUFJLE9BQU87QUFHWCxnQkFBSSxLQUFLLFdBQVcsWUFBWSxLQUFLLFdBQVc7QUFDOUMsbUJBQUssT0FBTyxLQUFLO0FBQUEsZ0JBQ2YsT0FBTztBQUFBLGdCQUNQLFFBQVEsV0FBVztBQUNqQix1QkFBSyxLQUFLLE1BQU0sSUFBSSxLQUFLLEVBQUU7QUFBQSxnQkFDN0I7QUFBQSxjQUNGLENBQUM7QUFFRCxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxtQkFBTyxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUcsV0FBVyxJQUFJLENBQUMsR0FBRyxDQUFDO0FBQ2hELGlCQUFLLEtBQUssSUFBSSxLQUFLLElBQUksR0FBRyxXQUFXLEVBQUUsQ0FBQyxHQUFHLENBQUM7QUFDNUMsa0JBQU0sV0FBVyxHQUFHO0FBR3BCLGlCQUFLLE9BQU8sTUFBTSxFQUFFO0FBR3BCLGdCQUFJLE1BQU0sS0FBSyxhQUFhLEVBQUU7QUFDOUIscUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFFL0Isa0JBQUksUUFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFHbEMsa0JBQUksT0FBTztBQUVULG9CQUFJLENBQUMsSUFBSTtBQUNQLHVCQUFLLFVBQVUsSUFBSSxDQUFDLENBQUM7QUFBQSxnQkFDdkI7QUFHQSxvQkFBSSxLQUFLLGFBQWEsQ0FBQyxNQUFNLFFBQVE7QUFDbkMsc0JBQUksY0FBY0EsUUFBTyxJQUFJO0FBQzdCLHNCQUFJLE1BQU0sY0FBZSxNQUFNO0FBQy9CLHdCQUFNLFVBQVU7QUFDaEIsd0JBQU0sTUFBTSxLQUFLLGVBQWUsTUFBTSxXQUFXO0FBQ2pELHdCQUFNLE1BQU0sS0FBSyx3QkFBd0IsSUFBSSxHQUFHO0FBQUEsZ0JBQ2xEO0FBRUEscUJBQUssbUJBQW1CLE9BQU8sTUFBTSxJQUFJLEtBQUssSUFBSSxDQUFDLEdBQUcsT0FBTyxPQUFPLFdBQVc7QUFBQSxjQUNqRjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVdBLG9CQUFvQixTQUFTLE9BQU8sTUFBTSxJQUFJLEtBQUssSUFBSSxTQUFTO0FBQzlELGdCQUFJLE9BQU87QUFDWCxnQkFBSSxNQUFNO0FBQ1YsZ0JBQUksT0FBTyxLQUFLO0FBQ2hCLGdCQUFJLFFBQVEsS0FBSyxJQUFJLE9BQU8sSUFBSTtBQUNoQyxnQkFBSSxVQUFVLEtBQUssSUFBSSxHQUFJLFFBQVEsSUFBSyxNQUFNLFFBQVEsR0FBRztBQUN6RCxnQkFBSSxXQUFXLEtBQUssSUFBSTtBQUd4QixrQkFBTSxVQUFVO0FBR2hCLGtCQUFNLFlBQVksWUFBWSxXQUFXO0FBRXZDLGtCQUFJLFFBQVEsS0FBSyxJQUFJLElBQUksWUFBWTtBQUNyQyx5QkFBVyxLQUFLLElBQUk7QUFDcEIscUJBQU8sT0FBTztBQUdkLG9CQUFNLEtBQUssTUFBTSxNQUFNLEdBQUcsSUFBSTtBQUc5QixrQkFBSSxPQUFPLEdBQUc7QUFDWixzQkFBTSxLQUFLLElBQUksSUFBSSxHQUFHO0FBQUEsY0FDeEIsT0FBTztBQUNMLHNCQUFNLEtBQUssSUFBSSxJQUFJLEdBQUc7QUFBQSxjQUN4QjtBQUdBLGtCQUFJLEtBQUssV0FBVztBQUNsQixzQkFBTSxVQUFVO0FBQUEsY0FDbEIsT0FBTztBQUNMLHFCQUFLLE9BQU8sS0FBSyxNQUFNLEtBQUssSUFBSTtBQUFBLGNBQ2xDO0FBR0Esa0JBQUksU0FBUztBQUNYLHFCQUFLLFVBQVU7QUFBQSxjQUNqQjtBQUdBLGtCQUFLLEtBQUssUUFBUSxPQUFPLE1BQVEsS0FBSyxRQUFRLE9BQU8sSUFBSztBQUN4RCw4QkFBYyxNQUFNLFNBQVM7QUFDN0Isc0JBQU0sWUFBWTtBQUNsQixzQkFBTSxVQUFVO0FBQ2hCLHFCQUFLLE9BQU8sSUFBSSxNQUFNLEdBQUc7QUFDekIscUJBQUssTUFBTSxRQUFRLE1BQU0sR0FBRztBQUFBLGNBQzlCO0FBQUEsWUFDRixHQUFHLE9BQU87QUFBQSxVQUNaO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFRQSxXQUFXLFNBQVMsSUFBSTtBQUN0QixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksUUFBUSxLQUFLLFdBQVcsRUFBRTtBQUU5QixnQkFBSSxTQUFTLE1BQU0sV0FBVztBQUM1QixrQkFBSSxLQUFLLFdBQVc7QUFDbEIsc0JBQU0sTUFBTSxLQUFLLHNCQUFzQkEsUUFBTyxJQUFJLFdBQVc7QUFBQSxjQUMvRDtBQUVBLDRCQUFjLE1BQU0sU0FBUztBQUM3QixvQkFBTSxZQUFZO0FBQ2xCLG1CQUFLLE9BQU8sTUFBTSxTQUFTLEVBQUU7QUFDN0Isb0JBQU0sVUFBVTtBQUNoQixtQkFBSyxNQUFNLFFBQVEsRUFBRTtBQUFBLFlBQ3ZCO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBVUEsTUFBTSxXQUFXO0FBQ2YsZ0JBQUksT0FBTztBQUNYLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxNQUFNLElBQUk7QUFHZCxnQkFBSSxLQUFLLFdBQVcsR0FBRztBQUVyQixxQkFBTyxLQUFLO0FBQUEsWUFDZCxXQUFXLEtBQUssV0FBVyxHQUFHO0FBQzVCLGtCQUFJLE9BQU8sS0FBSyxDQUFDLE1BQU0sV0FBVztBQUNoQyx1QkFBTyxLQUFLLENBQUM7QUFDYixxQkFBSyxRQUFRO0FBQUEsY0FDZixPQUFPO0FBRUwsd0JBQVEsS0FBSyxXQUFXLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRSxDQUFDO0FBQzdDLHVCQUFPLFFBQVEsTUFBTSxRQUFRO0FBQUEsY0FDL0I7QUFBQSxZQUNGLFdBQVcsS0FBSyxXQUFXLEdBQUc7QUFDNUIscUJBQU8sS0FBSyxDQUFDO0FBQ2IsbUJBQUssU0FBUyxLQUFLLENBQUMsR0FBRyxFQUFFO0FBQUEsWUFDM0I7QUFHQSxnQkFBSSxNQUFNLEtBQUssYUFBYSxFQUFFO0FBQzlCLHFCQUFTLElBQUUsR0FBRyxJQUFFLElBQUksUUFBUSxLQUFLO0FBQy9CLHNCQUFRLEtBQUssV0FBVyxJQUFJLENBQUMsQ0FBQztBQUU5QixrQkFBSSxPQUFPO0FBQ1Qsc0JBQU0sUUFBUTtBQUNkLG9CQUFJLEtBQUssYUFBYSxNQUFNLFNBQVMsTUFBTSxNQUFNLGNBQWM7QUFDN0Qsd0JBQU0sTUFBTSxhQUFhLE9BQU87QUFDaEMsc0JBQUksTUFBTTtBQUNSLDBCQUFNLE1BQU0sYUFBYSxZQUFZLE1BQU0sVUFBVTtBQUNyRCwwQkFBTSxNQUFNLGFBQWEsVUFBVSxNQUFNO0FBR3pDLHdCQUFJLEtBQUssUUFBUSxJQUFJLENBQUMsQ0FBQyxHQUFHO0FBQ3hCLDJCQUFLLE1BQU0sSUFBSSxDQUFDLEdBQUcsSUFBSTtBQUN2QiwyQkFBSyxLQUFLLElBQUksQ0FBQyxHQUFHLElBQUk7QUFBQSxvQkFDeEI7QUFBQSxrQkFDRjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFVQSxNQUFNLFdBQVc7QUFDZixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksT0FBTztBQUNYLGdCQUFJLE1BQU07QUFHVixnQkFBSSxLQUFLLFdBQVcsR0FBRztBQUVyQixtQkFBSyxLQUFLLFFBQVEsQ0FBQyxFQUFFO0FBQUEsWUFDdkIsV0FBVyxLQUFLLFdBQVcsR0FBRztBQUU1QixrQkFBSSxNQUFNLEtBQUssYUFBYTtBQUM1QixrQkFBSSxRQUFRLElBQUksUUFBUSxLQUFLLENBQUMsQ0FBQztBQUMvQixrQkFBSSxTQUFTLEdBQUc7QUFDZCxxQkFBSyxTQUFTLEtBQUssQ0FBQyxHQUFHLEVBQUU7QUFBQSxjQUMzQixPQUFPO0FBQ0wsdUJBQU8sV0FBVyxLQUFLLENBQUMsQ0FBQztBQUFBLGNBQzNCO0FBQUEsWUFDRixXQUFXLEtBQUssV0FBVyxHQUFHO0FBQzVCLHFCQUFPLFdBQVcsS0FBSyxDQUFDLENBQUM7QUFDekIsbUJBQUssU0FBUyxLQUFLLENBQUMsR0FBRyxFQUFFO0FBQUEsWUFDM0I7QUFHQSxnQkFBSTtBQUNKLGdCQUFJLE9BQU8sU0FBUyxVQUFVO0FBRTVCLGtCQUFJLEtBQUssV0FBVyxZQUFZLEtBQUssV0FBVztBQUM5QyxxQkFBSyxPQUFPLEtBQUs7QUFBQSxrQkFDZixPQUFPO0FBQUEsa0JBQ1AsUUFBUSxXQUFXO0FBQ2pCLHlCQUFLLEtBQUssTUFBTSxNQUFNLElBQUk7QUFBQSxrQkFDNUI7QUFBQSxnQkFDRixDQUFDO0FBRUQsdUJBQU87QUFBQSxjQUNUO0FBR0Esa0JBQUksT0FBTyxPQUFPLGFBQWE7QUFDN0IscUJBQUssUUFBUTtBQUFBLGNBQ2Y7QUFHQSxtQkFBSyxLQUFLLGFBQWEsRUFBRTtBQUN6Qix1QkFBUyxJQUFFLEdBQUcsSUFBRSxHQUFHLFFBQVEsS0FBSztBQUU5Qix3QkFBUSxLQUFLLFdBQVcsR0FBRyxDQUFDLENBQUM7QUFFN0Isb0JBQUksT0FBTztBQUdULHNCQUFJLEtBQUssUUFBUSxHQUFHLENBQUMsQ0FBQyxHQUFHO0FBQ3ZCLDBCQUFNLFlBQVksS0FBSyxLQUFLLEdBQUcsQ0FBQyxDQUFDO0FBQ2pDLDBCQUFNLGFBQWEsS0FBSyxZQUFZQSxRQUFPLElBQUksY0FBYyxNQUFNO0FBQUEsa0JBQ3JFO0FBQ0Esd0JBQU0sUUFBUTtBQUdkLHNCQUFJLEtBQUssYUFBYSxNQUFNLFNBQVMsTUFBTSxNQUFNLGNBQWM7QUFDN0QsMEJBQU0sTUFBTSxhQUFhLGFBQWEsZUFBZSxNQUFNQSxRQUFPLElBQUksV0FBVztBQUFBLGtCQUNuRixXQUFXLE1BQU0sT0FBTztBQUN0QiwwQkFBTSxNQUFNLGVBQWU7QUFBQSxrQkFDN0I7QUFHQSxzQkFBSSxPQUFPLEtBQUssS0FBSyxHQUFHLENBQUMsQ0FBQztBQUMxQixzQkFBSSxZQUFhLEtBQUssUUFBUSxNQUFNLE9BQU8sRUFBRSxDQUFDLElBQUksS0FBSyxRQUFRLE1BQU0sT0FBTyxFQUFFLENBQUMsS0FBSyxNQUFRO0FBQzVGLHNCQUFJLFVBQVcsV0FBVyxNQUFRLEtBQUssSUFBSSxNQUFNLEtBQUs7QUFHdEQsc0JBQUksS0FBSyxXQUFXLEdBQUcsQ0FBQyxDQUFDLEtBQUssQ0FBQyxNQUFNLFNBQVM7QUFDNUMseUJBQUssWUFBWSxHQUFHLENBQUMsQ0FBQztBQUN0Qix5QkFBSyxXQUFXLEdBQUcsQ0FBQyxDQUFDLElBQUksV0FBVyxLQUFLLE9BQU8sS0FBSyxNQUFNLEtBQUssR0FBRyxPQUFPO0FBQUEsa0JBQzVFO0FBRUEsdUJBQUssTUFBTSxRQUFRLE1BQU0sR0FBRztBQUFBLGdCQUM5QjtBQUFBLGNBQ0Y7QUFBQSxZQUNGLE9BQU87QUFDTCxzQkFBUSxLQUFLLFdBQVcsRUFBRTtBQUMxQixxQkFBTyxRQUFRLE1BQU0sUUFBUSxLQUFLO0FBQUEsWUFDcEM7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFVQSxNQUFNLFdBQVc7QUFDZixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksT0FBTztBQUNYLGdCQUFJLE1BQU07QUFHVixnQkFBSSxLQUFLLFdBQVcsR0FBRztBQUVyQixrQkFBSSxLQUFLLFFBQVEsUUFBUTtBQUN2QixxQkFBSyxLQUFLLFFBQVEsQ0FBQyxFQUFFO0FBQUEsY0FDdkI7QUFBQSxZQUNGLFdBQVcsS0FBSyxXQUFXLEdBQUc7QUFFNUIsa0JBQUksTUFBTSxLQUFLLGFBQWE7QUFDNUIsa0JBQUksUUFBUSxJQUFJLFFBQVEsS0FBSyxDQUFDLENBQUM7QUFDL0Isa0JBQUksU0FBUyxHQUFHO0FBQ2QscUJBQUssU0FBUyxLQUFLLENBQUMsR0FBRyxFQUFFO0FBQUEsY0FDM0IsV0FBVyxLQUFLLFFBQVEsUUFBUTtBQUM5QixxQkFBSyxLQUFLLFFBQVEsQ0FBQyxFQUFFO0FBQ3JCLHVCQUFPLFdBQVcsS0FBSyxDQUFDLENBQUM7QUFBQSxjQUMzQjtBQUFBLFlBQ0YsV0FBVyxLQUFLLFdBQVcsR0FBRztBQUM1QixxQkFBTyxXQUFXLEtBQUssQ0FBQyxDQUFDO0FBQ3pCLG1CQUFLLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRTtBQUFBLFlBQzNCO0FBR0EsZ0JBQUksT0FBTyxPQUFPLGFBQWE7QUFDN0IscUJBQU87QUFBQSxZQUNUO0FBR0EsZ0JBQUksT0FBTyxTQUFTLGFBQWEsS0FBSyxXQUFXLFlBQVksS0FBSyxZQUFZO0FBQzVFLG1CQUFLLE9BQU8sS0FBSztBQUFBLGdCQUNmLE9BQU87QUFBQSxnQkFDUCxRQUFRLFdBQVc7QUFDakIsdUJBQUssS0FBSyxNQUFNLE1BQU0sSUFBSTtBQUFBLGdCQUM1QjtBQUFBLGNBQ0YsQ0FBQztBQUVELHFCQUFPO0FBQUEsWUFDVDtBQUdBLGdCQUFJLFFBQVEsS0FBSyxXQUFXLEVBQUU7QUFFOUIsZ0JBQUksT0FBTztBQUNULGtCQUFJLE9BQU8sU0FBUyxZQUFZLFFBQVEsR0FBRztBQUV6QyxvQkFBSSxVQUFVLEtBQUssUUFBUSxFQUFFO0FBQzdCLG9CQUFJLFNBQVM7QUFDWCx1QkFBSyxNQUFNLElBQUksSUFBSTtBQUFBLGdCQUNyQjtBQUdBLHNCQUFNLFFBQVE7QUFDZCxzQkFBTSxTQUFTO0FBQ2YscUJBQUssWUFBWSxFQUFFO0FBR25CLG9CQUFJLENBQUMsS0FBSyxhQUFhLE1BQU0sU0FBUyxDQUFDLE1BQU0sTUFBTSxNQUFNLFFBQVEsR0FBRztBQUNsRSx3QkFBTSxNQUFNLGNBQWM7QUFBQSxnQkFDNUI7QUFHQSxvQkFBSSxjQUFjLFdBQVc7QUFFM0Isc0JBQUksU0FBUztBQUNYLHlCQUFLLEtBQUssSUFBSSxJQUFJO0FBQUEsa0JBQ3BCO0FBRUEsdUJBQUssTUFBTSxRQUFRLEVBQUU7QUFBQSxnQkFDdkI7QUFHQSxvQkFBSSxXQUFXLENBQUMsS0FBSyxXQUFXO0FBQzlCLHNCQUFJLFdBQVcsV0FBVztBQUN4Qix3QkFBSSxDQUFDLEtBQUssV0FBVztBQUNuQixrQ0FBWTtBQUFBLG9CQUNkLE9BQU87QUFDTCxpQ0FBVyxVQUFVLENBQUM7QUFBQSxvQkFDeEI7QUFBQSxrQkFDRjtBQUNBLDZCQUFXLFVBQVUsQ0FBQztBQUFBLGdCQUN4QixPQUFPO0FBQ0wsOEJBQVk7QUFBQSxnQkFDZDtBQUFBLGNBQ0YsT0FBTztBQUNMLG9CQUFJLEtBQUssV0FBVztBQUNsQixzQkFBSSxXQUFXLEtBQUssUUFBUSxFQUFFLElBQUlBLFFBQU8sSUFBSSxjQUFjLE1BQU0sYUFBYTtBQUM5RSxzQkFBSSxXQUFXLE1BQU0sWUFBWSxNQUFNLFlBQVksTUFBTSxRQUFRO0FBQ2pFLHlCQUFPLE1BQU0sU0FBUyxXQUFXLFdBQVcsS0FBSyxJQUFJLE1BQU0sS0FBSztBQUFBLGdCQUNsRSxPQUFPO0FBQ0wseUJBQU8sTUFBTSxNQUFNO0FBQUEsZ0JBQ3JCO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxTQUFTLFNBQVMsSUFBSTtBQUNwQixnQkFBSSxPQUFPO0FBR1gsZ0JBQUksT0FBTyxPQUFPLFVBQVU7QUFDMUIsa0JBQUksUUFBUSxLQUFLLFdBQVcsRUFBRTtBQUM5QixxQkFBTyxRQUFRLENBQUMsTUFBTSxVQUFVO0FBQUEsWUFDbEM7QUFHQSxxQkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLFFBQVEsUUFBUSxLQUFLO0FBQ3hDLGtCQUFJLENBQUMsS0FBSyxRQUFRLENBQUMsRUFBRSxTQUFTO0FBQzVCLHVCQUFPO0FBQUEsY0FDVDtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxVQUFVLFNBQVMsSUFBSTtBQUNyQixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksV0FBVyxLQUFLO0FBR3BCLGdCQUFJLFFBQVEsS0FBSyxXQUFXLEVBQUU7QUFDOUIsZ0JBQUksT0FBTztBQUNULHlCQUFXLEtBQUssUUFBUSxNQUFNLE9BQU8sRUFBRSxDQUFDLElBQUk7QUFBQSxZQUM5QztBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxPQUFPLFdBQVc7QUFDaEIsbUJBQU8sS0FBSztBQUFBLFVBQ2Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsUUFBUSxXQUFXO0FBQ2pCLGdCQUFJLE9BQU87QUFHWCxnQkFBSSxTQUFTLEtBQUs7QUFDbEIscUJBQVMsSUFBRSxHQUFHLElBQUUsT0FBTyxRQUFRLEtBQUs7QUFFbEMsa0JBQUksQ0FBQyxPQUFPLENBQUMsRUFBRSxTQUFTO0FBQ3RCLHFCQUFLLEtBQUssT0FBTyxDQUFDLEVBQUUsR0FBRztBQUFBLGNBQ3pCO0FBR0Esa0JBQUksQ0FBQyxLQUFLLFdBQVc7QUFFbkIscUJBQUssWUFBWSxPQUFPLENBQUMsRUFBRSxLQUFLO0FBR2hDLHVCQUFPLENBQUMsRUFBRSxNQUFNLG9CQUFvQixTQUFTLE9BQU8sQ0FBQyxFQUFFLFVBQVUsS0FBSztBQUN0RSx1QkFBTyxDQUFDLEVBQUUsTUFBTSxvQkFBb0JBLFFBQU8sZUFBZSxPQUFPLENBQUMsRUFBRSxTQUFTLEtBQUs7QUFDbEYsdUJBQU8sQ0FBQyxFQUFFLE1BQU0sb0JBQW9CLFNBQVMsT0FBTyxDQUFDLEVBQUUsUUFBUSxLQUFLO0FBR3BFLGdCQUFBQSxRQUFPLG1CQUFtQixPQUFPLENBQUMsRUFBRSxLQUFLO0FBQUEsY0FDM0M7QUFHQSxxQkFBTyxPQUFPLENBQUMsRUFBRTtBQUdqQixtQkFBSyxZQUFZLE9BQU8sQ0FBQyxFQUFFLEdBQUc7QUFBQSxZQUNoQztBQUdBLGdCQUFJLFFBQVFBLFFBQU8sT0FBTyxRQUFRLElBQUk7QUFDdEMsZ0JBQUksU0FBUyxHQUFHO0FBQ2QsY0FBQUEsUUFBTyxPQUFPLE9BQU8sT0FBTyxDQUFDO0FBQUEsWUFDL0I7QUFHQSxnQkFBSSxXQUFXO0FBQ2YsaUJBQUssSUFBRSxHQUFHLElBQUVBLFFBQU8sT0FBTyxRQUFRLEtBQUs7QUFDckMsa0JBQUlBLFFBQU8sT0FBTyxDQUFDLEVBQUUsU0FBUyxLQUFLLFFBQVEsS0FBSyxLQUFLLFFBQVFBLFFBQU8sT0FBTyxDQUFDLEVBQUUsSUFBSSxLQUFLLEdBQUc7QUFDeEYsMkJBQVc7QUFDWDtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBRUEsZ0JBQUksU0FBUyxVQUFVO0FBQ3JCLHFCQUFPLE1BQU0sS0FBSyxJQUFJO0FBQUEsWUFDeEI7QUFHQSxZQUFBQSxRQUFPLFVBQVU7QUFHakIsaUJBQUssU0FBUztBQUNkLGlCQUFLLFVBQVUsQ0FBQztBQUNoQixtQkFBTztBQUVQLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVVBLElBQUksU0FBUyxPQUFPLElBQUksSUFBSSxNQUFNO0FBQ2hDLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUssUUFBUSxLQUFLO0FBRS9CLGdCQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLHFCQUFPLEtBQUssT0FBTyxFQUFDLElBQVEsSUFBUSxLQUFVLElBQUksRUFBQyxJQUFRLEdBQU0sQ0FBQztBQUFBLFlBQ3BFO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVNBLEtBQUssU0FBUyxPQUFPLElBQUksSUFBSTtBQUMzQixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLLFFBQVEsS0FBSztBQUMvQixnQkFBSSxJQUFJO0FBR1IsZ0JBQUksT0FBTyxPQUFPLFVBQVU7QUFDMUIsbUJBQUs7QUFDTCxtQkFBSztBQUFBLFlBQ1A7QUFFQSxnQkFBSSxNQUFNLElBQUk7QUFFWixtQkFBSyxJQUFFLEdBQUcsSUFBRSxPQUFPLFFBQVEsS0FBSztBQUM5QixvQkFBSSxPQUFRLE9BQU8sT0FBTyxDQUFDLEVBQUU7QUFDN0Isb0JBQUksT0FBTyxPQUFPLENBQUMsRUFBRSxNQUFNLFFBQVEsQ0FBQyxNQUFNLE1BQU07QUFDOUMseUJBQU8sT0FBTyxHQUFHLENBQUM7QUFDbEI7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFBQSxZQUNGLFdBQVcsT0FBTztBQUVoQixtQkFBSyxRQUFRLEtBQUssSUFBSSxDQUFDO0FBQUEsWUFDekIsT0FBTztBQUVMLGtCQUFJLE9BQU8sT0FBTyxLQUFLLElBQUk7QUFDM0IsbUJBQUssSUFBRSxHQUFHLElBQUUsS0FBSyxRQUFRLEtBQUs7QUFDNUIsb0JBQUssS0FBSyxDQUFDLEVBQUUsUUFBUSxLQUFLLE1BQU0sS0FBTSxNQUFNLFFBQVEsS0FBSyxLQUFLLENBQUMsQ0FBQyxDQUFDLEdBQUc7QUFDbEUsdUJBQUssS0FBSyxDQUFDLENBQUMsSUFBSSxDQUFDO0FBQUEsZ0JBQ25CO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBU0EsTUFBTSxTQUFTLE9BQU8sSUFBSSxJQUFJO0FBQzVCLGdCQUFJLE9BQU87QUFHWCxpQkFBSyxHQUFHLE9BQU8sSUFBSSxJQUFJLENBQUM7QUFFeEIsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVNBLE9BQU8sU0FBUyxPQUFPLElBQUksS0FBSztBQUM5QixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLLFFBQVEsS0FBSztBQUcvQixxQkFBUyxJQUFFLE9BQU8sU0FBTyxHQUFHLEtBQUcsR0FBRyxLQUFLO0FBRXJDLGtCQUFJLENBQUMsT0FBTyxDQUFDLEVBQUUsTUFBTSxPQUFPLENBQUMsRUFBRSxPQUFPLE1BQU0sVUFBVSxRQUFRO0FBQzVELDJCQUFXLFNBQVMsSUFBSTtBQUN0QixxQkFBRyxLQUFLLE1BQU0sSUFBSSxHQUFHO0FBQUEsZ0JBQ3ZCLEVBQUUsS0FBSyxNQUFNLE9BQU8sQ0FBQyxFQUFFLEVBQUUsR0FBRyxDQUFDO0FBRzdCLG9CQUFJLE9BQU8sQ0FBQyxFQUFFLE1BQU07QUFDbEIsdUJBQUssSUFBSSxPQUFPLE9BQU8sQ0FBQyxFQUFFLElBQUksT0FBTyxDQUFDLEVBQUUsRUFBRTtBQUFBLGdCQUM1QztBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBR0EsaUJBQUssV0FBVyxLQUFLO0FBRXJCLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBUUEsWUFBWSxTQUFTLE9BQU87QUFDMUIsZ0JBQUksT0FBTztBQUVYLGdCQUFJLEtBQUssT0FBTyxTQUFTLEdBQUc7QUFDMUIsa0JBQUksT0FBTyxLQUFLLE9BQU8sQ0FBQztBQUd4QixrQkFBSSxLQUFLLFVBQVUsT0FBTztBQUN4QixxQkFBSyxPQUFPLE1BQU07QUFDbEIscUJBQUssV0FBVztBQUFBLGNBQ2xCO0FBR0Esa0JBQUksQ0FBQyxPQUFPO0FBQ1YscUJBQUssT0FBTztBQUFBLGNBQ2Q7QUFBQSxZQUNGO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsUUFBUSxTQUFTLE9BQU87QUFDdEIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFNBQVMsTUFBTTtBQUtuQixnQkFBSSxDQUFDLEtBQUssYUFBYSxNQUFNLFNBQVMsQ0FBQyxNQUFNLE1BQU0sVUFBVSxDQUFDLE1BQU0sTUFBTSxTQUFTLE1BQU0sTUFBTSxjQUFjLE1BQU0sT0FBTztBQUN4SCx5QkFBVyxLQUFLLE9BQU8sS0FBSyxNQUFNLEtBQUssR0FBRyxHQUFHO0FBQzdDLHFCQUFPO0FBQUEsWUFDVDtBQUdBLGdCQUFJLE9BQU8sQ0FBQyxFQUFFLE1BQU0sU0FBUyxLQUFLLFFBQVEsTUFBTSxFQUFFLENBQUM7QUFHbkQsaUJBQUssTUFBTSxPQUFPLE1BQU0sR0FBRztBQUczQixnQkFBSSxDQUFDLEtBQUssYUFBYSxNQUFNO0FBQzNCLG1CQUFLLEtBQUssTUFBTSxLQUFLLElBQUksRUFBRSxLQUFLLE1BQU0sR0FBRztBQUFBLFlBQzNDO0FBR0EsZ0JBQUksS0FBSyxhQUFhLE1BQU07QUFDMUIsbUJBQUssTUFBTSxRQUFRLE1BQU0sR0FBRztBQUM1QixvQkFBTSxRQUFRLE1BQU0sVUFBVTtBQUM5QixvQkFBTSxZQUFZO0FBQ2xCLG9CQUFNLGFBQWFBLFFBQU8sSUFBSTtBQUU5QixrQkFBSSxXQUFZLE1BQU0sUUFBUSxNQUFNLFVBQVUsTUFBUSxLQUFLLElBQUksTUFBTSxLQUFLO0FBQzFFLG1CQUFLLFdBQVcsTUFBTSxHQUFHLElBQUksV0FBVyxLQUFLLE9BQU8sS0FBSyxNQUFNLEtBQUssR0FBRyxPQUFPO0FBQUEsWUFDaEY7QUFHQSxnQkFBSSxLQUFLLGFBQWEsQ0FBQyxNQUFNO0FBQzNCLG9CQUFNLFVBQVU7QUFDaEIsb0JBQU0sU0FBUztBQUNmLG9CQUFNLFFBQVEsTUFBTSxVQUFVO0FBQzlCLG9CQUFNLFlBQVk7QUFDbEIsbUJBQUssWUFBWSxNQUFNLEdBQUc7QUFHMUIsbUJBQUssYUFBYSxNQUFNLEtBQUs7QUFHN0IsY0FBQUEsUUFBTyxhQUFhO0FBQUEsWUFDdEI7QUFHQSxnQkFBSSxDQUFDLEtBQUssYUFBYSxDQUFDLE1BQU07QUFDNUIsbUJBQUssS0FBSyxNQUFNLEtBQUssSUFBSTtBQUFBLFlBQzNCO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsYUFBYSxTQUFTLElBQUk7QUFDeEIsZ0JBQUksT0FBTztBQUVYLGdCQUFJLEtBQUssV0FBVyxFQUFFLEdBQUc7QUFFdkIsa0JBQUksT0FBTyxLQUFLLFdBQVcsRUFBRSxNQUFNLFlBQVk7QUFDN0MsNkJBQWEsS0FBSyxXQUFXLEVBQUUsQ0FBQztBQUFBLGNBQ2xDLE9BQU87QUFDTCxvQkFBSSxRQUFRLEtBQUssV0FBVyxFQUFFO0FBQzlCLG9CQUFJLFNBQVMsTUFBTSxPQUFPO0FBQ3hCLHdCQUFNLE1BQU0sb0JBQW9CLFNBQVMsS0FBSyxXQUFXLEVBQUUsR0FBRyxLQUFLO0FBQUEsZ0JBQ3JFO0FBQUEsY0FDRjtBQUVBLHFCQUFPLEtBQUssV0FBVyxFQUFFO0FBQUEsWUFDM0I7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxZQUFZLFNBQVMsSUFBSTtBQUN2QixnQkFBSSxPQUFPO0FBR1gscUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxRQUFRLFFBQVEsS0FBSztBQUN4QyxrQkFBSSxPQUFPLEtBQUssUUFBUSxDQUFDLEVBQUUsS0FBSztBQUM5Qix1QkFBTyxLQUFLLFFBQVEsQ0FBQztBQUFBLGNBQ3ZCO0FBQUEsWUFDRjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxnQkFBZ0IsV0FBVztBQUN6QixnQkFBSSxPQUFPO0FBRVgsaUJBQUssT0FBTztBQUdaLHFCQUFTLElBQUUsR0FBRyxJQUFFLEtBQUssUUFBUSxRQUFRLEtBQUs7QUFDeEMsa0JBQUksS0FBSyxRQUFRLENBQUMsRUFBRSxRQUFRO0FBQzFCLHVCQUFPLEtBQUssUUFBUSxDQUFDLEVBQUUsTUFBTTtBQUFBLGNBQy9CO0FBQUEsWUFDRjtBQUdBLG1CQUFPLElBQUlJLE9BQU0sSUFBSTtBQUFBLFVBQ3ZCO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFLQSxRQUFRLFdBQVc7QUFDakIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFFBQVEsS0FBSztBQUNqQixnQkFBSSxNQUFNO0FBQ1YsZ0JBQUksSUFBSTtBQUdSLGdCQUFJLEtBQUssUUFBUSxTQUFTLE9BQU87QUFDL0I7QUFBQSxZQUNGO0FBR0EsaUJBQUssSUFBRSxHQUFHLElBQUUsS0FBSyxRQUFRLFFBQVEsS0FBSztBQUNwQyxrQkFBSSxLQUFLLFFBQVEsQ0FBQyxFQUFFLFFBQVE7QUFDMUI7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUdBLGlCQUFLLElBQUUsS0FBSyxRQUFRLFNBQVMsR0FBRyxLQUFHLEdBQUcsS0FBSztBQUN6QyxrQkFBSSxPQUFPLE9BQU87QUFDaEI7QUFBQSxjQUNGO0FBRUEsa0JBQUksS0FBSyxRQUFRLENBQUMsRUFBRSxRQUFRO0FBRTFCLG9CQUFJLEtBQUssYUFBYSxLQUFLLFFBQVEsQ0FBQyxFQUFFLE9BQU87QUFDM0MsdUJBQUssUUFBUSxDQUFDLEVBQUUsTUFBTSxXQUFXLENBQUM7QUFBQSxnQkFDcEM7QUFHQSxxQkFBSyxRQUFRLE9BQU8sR0FBRyxDQUFDO0FBQ3hCO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFBQSxVQUNGO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsY0FBYyxTQUFTLElBQUk7QUFDekIsZ0JBQUksT0FBTztBQUVYLGdCQUFJLE9BQU8sT0FBTyxhQUFhO0FBQzdCLGtCQUFJLE1BQU0sQ0FBQztBQUNYLHVCQUFTLElBQUUsR0FBRyxJQUFFLEtBQUssUUFBUSxRQUFRLEtBQUs7QUFDeEMsb0JBQUksS0FBSyxLQUFLLFFBQVEsQ0FBQyxFQUFFLEdBQUc7QUFBQSxjQUM5QjtBQUVBLHFCQUFPO0FBQUEsWUFDVCxPQUFPO0FBQ0wscUJBQU8sQ0FBQyxFQUFFO0FBQUEsWUFDWjtBQUFBLFVBQ0Y7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxnQkFBZ0IsU0FBUyxPQUFPO0FBQzlCLGdCQUFJLE9BQU87QUFHWCxrQkFBTSxNQUFNLGVBQWVKLFFBQU8sSUFBSSxtQkFBbUI7QUFDekQsa0JBQU0sTUFBTSxhQUFhLFNBQVMsTUFBTSxLQUFLLElBQUk7QUFHakQsZ0JBQUksTUFBTSxTQUFTO0FBQ2pCLG9CQUFNLE1BQU0sYUFBYSxRQUFRLE1BQU0sT0FBTztBQUFBLFlBQ2hELE9BQU87QUFDTCxvQkFBTSxNQUFNLGFBQWEsUUFBUSxNQUFNLEtBQUs7QUFBQSxZQUM5QztBQUdBLGtCQUFNLE1BQU0sYUFBYSxPQUFPLE1BQU07QUFDdEMsZ0JBQUksTUFBTSxPQUFPO0FBQ2Ysb0JBQU0sTUFBTSxhQUFhLFlBQVksTUFBTSxVQUFVO0FBQ3JELG9CQUFNLE1BQU0sYUFBYSxVQUFVLE1BQU0sU0FBUztBQUFBLFlBQ3BEO0FBQ0Esa0JBQU0sTUFBTSxhQUFhLGFBQWEsZUFBZSxNQUFNLE9BQU9BLFFBQU8sSUFBSSxXQUFXO0FBRXhGLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLGNBQWMsU0FBUyxNQUFNO0FBQzNCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxRQUFRQSxRQUFPLGNBQWNBLFFBQU8sV0FBVyxPQUFPLFFBQVEsT0FBTyxLQUFLO0FBRTlFLGdCQUFJLENBQUMsS0FBSyxjQUFjO0FBQ3RCLHFCQUFPO0FBQUEsWUFDVDtBQUVBLGdCQUFJQSxRQUFPLGtCQUFrQixLQUFLLGNBQWM7QUFDOUMsbUJBQUssYUFBYSxVQUFVO0FBQzVCLG1CQUFLLGFBQWEsV0FBVyxDQUFDO0FBQzlCLGtCQUFJLE9BQU87QUFDVCxvQkFBSTtBQUFFLHVCQUFLLGFBQWEsU0FBU0EsUUFBTztBQUFBLGdCQUFnQixTQUFRLEdBQUc7QUFBQSxnQkFBQztBQUFBLGNBQ3RFO0FBQUEsWUFDRjtBQUNBLGlCQUFLLGVBQWU7QUFFcEIsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLGFBQWEsU0FBUyxNQUFNO0FBQzFCLGdCQUFJLFVBQVUsa0JBQWtCLEtBQUtBLFFBQU8sY0FBY0EsUUFBTyxXQUFXLFNBQVM7QUFDckYsZ0JBQUksQ0FBQyxTQUFTO0FBQ1osbUJBQUssTUFBTTtBQUFBLFlBQ2I7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQVNBLFlBQUlJLFNBQVEsU0FBUyxNQUFNO0FBQ3pCLGVBQUssVUFBVTtBQUNmLGVBQUssS0FBSztBQUFBLFFBQ1o7QUFDQSxRQUFBQSxPQUFNLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS2hCLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUs7QUFHbEIsaUJBQUssU0FBUyxPQUFPO0FBQ3JCLGlCQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBSyxVQUFVLE9BQU87QUFDdEIsaUJBQUssUUFBUSxPQUFPO0FBQ3BCLGlCQUFLLFFBQVE7QUFDYixpQkFBSyxVQUFVO0FBQ2YsaUJBQUssU0FBUztBQUNkLGlCQUFLLFVBQVU7QUFHZixpQkFBSyxNQUFNLEVBQUVKLFFBQU87QUFHcEIsbUJBQU8sUUFBUSxLQUFLLElBQUk7QUFHeEIsaUJBQUssT0FBTztBQUVaLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxRQUFRLFdBQVc7QUFDakIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFNBQVMsS0FBSztBQUNsQixnQkFBSSxTQUFVQSxRQUFPLFVBQVUsS0FBSyxVQUFVLEtBQUssUUFBUSxTQUFVLElBQUksS0FBSztBQUU5RSxnQkFBSSxPQUFPLFdBQVc7QUFFcEIsbUJBQUssUUFBUyxPQUFPQSxRQUFPLElBQUksZUFBZSxjQUFlQSxRQUFPLElBQUksZUFBZSxJQUFJQSxRQUFPLElBQUksV0FBVztBQUNsSCxtQkFBSyxNQUFNLEtBQUssZUFBZSxRQUFRQSxRQUFPLElBQUksV0FBVztBQUM3RCxtQkFBSyxNQUFNLFNBQVM7QUFDcEIsbUJBQUssTUFBTSxRQUFRQSxRQUFPLFVBQVU7QUFBQSxZQUN0QyxXQUFXLENBQUNBLFFBQU8sU0FBUztBQUUxQixtQkFBSyxRQUFRQSxRQUFPLGtCQUFrQjtBQUd0QyxtQkFBSyxXQUFXLEtBQUssZUFBZSxLQUFLLElBQUk7QUFDN0MsbUJBQUssTUFBTSxpQkFBaUIsU0FBUyxLQUFLLFVBQVUsS0FBSztBQUd6RCxtQkFBSyxVQUFVLEtBQUssY0FBYyxLQUFLLElBQUk7QUFDM0MsbUJBQUssTUFBTSxpQkFBaUJBLFFBQU8sZUFBZSxLQUFLLFNBQVMsS0FBSztBQUlyRSxtQkFBSyxTQUFTLEtBQUssYUFBYSxLQUFLLElBQUk7QUFDekMsbUJBQUssTUFBTSxpQkFBaUIsU0FBUyxLQUFLLFFBQVEsS0FBSztBQUd2RCxtQkFBSyxNQUFNLE1BQU0sT0FBTztBQUN4QixtQkFBSyxNQUFNLFVBQVUsT0FBTyxhQUFhLE9BQU8sU0FBUyxPQUFPO0FBQ2hFLG1CQUFLLE1BQU0sU0FBUyxTQUFTQSxRQUFPLE9BQU87QUFHM0MsbUJBQUssTUFBTSxLQUFLO0FBQUEsWUFDbEI7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsT0FBTyxXQUFXO0FBQ2hCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUs7QUFHbEIsaUJBQUssU0FBUyxPQUFPO0FBQ3JCLGlCQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBSyxVQUFVLE9BQU87QUFDdEIsaUJBQUssUUFBUSxPQUFPO0FBQ3BCLGlCQUFLLFFBQVE7QUFDYixpQkFBSyxZQUFZO0FBQ2pCLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxTQUFTO0FBQ2QsaUJBQUssVUFBVTtBQUdmLGlCQUFLLE1BQU0sRUFBRUEsUUFBTztBQUVwQixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUtBLGdCQUFnQixXQUFXO0FBQ3pCLGdCQUFJLE9BQU87QUFHWCxpQkFBSyxRQUFRLE1BQU0sYUFBYSxLQUFLLEtBQUssS0FBSyxNQUFNLFFBQVEsS0FBSyxNQUFNLE1BQU0sT0FBTyxDQUFDO0FBR3RGLGlCQUFLLE1BQU0sb0JBQW9CLFNBQVMsS0FBSyxVQUFVLEtBQUs7QUFBQSxVQUM5RDtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS0EsZUFBZSxXQUFXO0FBQ3hCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUs7QUFHbEIsbUJBQU8sWUFBWSxLQUFLLEtBQUssS0FBSyxNQUFNLFdBQVcsRUFBRSxJQUFJO0FBR3pELGdCQUFJLE9BQU8sS0FBSyxPQUFPLE9BQU8sRUFBRSxXQUFXLEdBQUc7QUFDNUMscUJBQU8sVUFBVSxFQUFDLFdBQVcsQ0FBQyxHQUFHLE9BQU8sWUFBWSxHQUFJLEVBQUM7QUFBQSxZQUMzRDtBQUVBLGdCQUFJLE9BQU8sV0FBVyxVQUFVO0FBQzlCLHFCQUFPLFNBQVM7QUFDaEIscUJBQU8sTUFBTSxNQUFNO0FBQ25CLHFCQUFPLFdBQVc7QUFBQSxZQUNwQjtBQUdBLGlCQUFLLE1BQU0sb0JBQW9CQSxRQUFPLGVBQWUsS0FBSyxTQUFTLEtBQUs7QUFBQSxVQUMxRTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS0EsY0FBYyxXQUFXO0FBQ3ZCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUs7QUFHbEIsZ0JBQUksT0FBTyxjQUFjLFVBQVU7QUFHakMscUJBQU8sWUFBWSxLQUFLLEtBQUssS0FBSyxNQUFNLFdBQVcsRUFBRSxJQUFJO0FBR3pELGtCQUFJLE9BQU8sUUFBUSxVQUFVLENBQUMsTUFBTSxVQUFVO0FBQzVDLHVCQUFPLFFBQVEsVUFBVSxDQUFDLElBQUksT0FBTyxZQUFZO0FBQUEsY0FDbkQ7QUFHQSxxQkFBTyxPQUFPLElBQUk7QUFBQSxZQUNwQjtBQUdBLGlCQUFLLE1BQU0sb0JBQW9CLFNBQVMsS0FBSyxRQUFRLEtBQUs7QUFBQSxVQUM1RDtBQUFBLFFBQ0Y7QUFLQSxZQUFJLFFBQVEsQ0FBQztBQU1iLFlBQUksYUFBYSxTQUFTLE1BQU07QUFDOUIsY0FBSSxNQUFNLEtBQUs7QUFHZixjQUFJLE1BQU0sR0FBRyxHQUFHO0FBRWQsaUJBQUssWUFBWSxNQUFNLEdBQUcsRUFBRTtBQUc1QixzQkFBVSxJQUFJO0FBRWQ7QUFBQSxVQUNGO0FBRUEsY0FBSSxzQkFBc0IsS0FBSyxHQUFHLEdBQUc7QUFFbkMsZ0JBQUksT0FBTyxLQUFLLElBQUksTUFBTSxHQUFHLEVBQUUsQ0FBQyxDQUFDO0FBQ2pDLGdCQUFJLFdBQVcsSUFBSSxXQUFXLEtBQUssTUFBTTtBQUN6QyxxQkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLFFBQVEsRUFBRSxHQUFHO0FBQ2hDLHVCQUFTLENBQUMsSUFBSSxLQUFLLFdBQVcsQ0FBQztBQUFBLFlBQ2pDO0FBRUEsNEJBQWdCLFNBQVMsUUFBUSxJQUFJO0FBQUEsVUFDdkMsT0FBTztBQUVMLGdCQUFJLE1BQU0sSUFBSSxlQUFlO0FBQzdCLGdCQUFJLEtBQUssS0FBSyxLQUFLLFFBQVEsS0FBSyxJQUFJO0FBQ3BDLGdCQUFJLGtCQUFrQixLQUFLLEtBQUs7QUFDaEMsZ0JBQUksZUFBZTtBQUduQixnQkFBSSxLQUFLLEtBQUssU0FBUztBQUNyQixxQkFBTyxLQUFLLEtBQUssS0FBSyxPQUFPLEVBQUUsUUFBUSxTQUFTLEtBQUs7QUFDbkQsb0JBQUksaUJBQWlCLEtBQUssS0FBSyxLQUFLLFFBQVEsR0FBRyxDQUFDO0FBQUEsY0FDbEQsQ0FBQztBQUFBLFlBQ0g7QUFFQSxnQkFBSSxTQUFTLFdBQVc7QUFFdEIsa0JBQUksUUFBUSxJQUFJLFNBQVMsSUFBSSxDQUFDO0FBQzlCLGtCQUFJLFNBQVMsT0FBTyxTQUFTLE9BQU8sU0FBUyxLQUFLO0FBQ2hELHFCQUFLLE1BQU0sYUFBYSxNQUFNLDRDQUE0QyxJQUFJLFNBQVMsR0FBRztBQUMxRjtBQUFBLGNBQ0Y7QUFFQSw4QkFBZ0IsSUFBSSxVQUFVLElBQUk7QUFBQSxZQUNwQztBQUNBLGdCQUFJLFVBQVUsV0FBVztBQUV2QixrQkFBSSxLQUFLLFdBQVc7QUFDbEIscUJBQUssU0FBUztBQUNkLHFCQUFLLFlBQVk7QUFDakIscUJBQUssVUFBVSxDQUFDO0FBQ2hCLHVCQUFPLE1BQU0sR0FBRztBQUNoQixxQkFBSyxLQUFLO0FBQUEsY0FDWjtBQUFBLFlBQ0Y7QUFDQSx3QkFBWSxHQUFHO0FBQUEsVUFDakI7QUFBQSxRQUNGO0FBTUEsWUFBSSxjQUFjLFNBQVMsS0FBSztBQUM5QixjQUFJO0FBQ0YsZ0JBQUksS0FBSztBQUFBLFVBQ1gsU0FBUyxHQUFHO0FBQ1YsZ0JBQUksUUFBUTtBQUFBLFVBQ2Q7QUFBQSxRQUNGO0FBT0EsWUFBSSxrQkFBa0IsU0FBUyxhQUFhLE1BQU07QUFFaEQsY0FBSSxRQUFRLFdBQVc7QUFDckIsaUJBQUssTUFBTSxhQUFhLE1BQU0sNkJBQTZCO0FBQUEsVUFDN0Q7QUFHQSxjQUFJLFVBQVUsU0FBUyxRQUFRO0FBQzdCLGdCQUFJLFVBQVUsS0FBSyxRQUFRLFNBQVMsR0FBRztBQUNyQyxvQkFBTSxLQUFLLElBQUksSUFBSTtBQUNuQix3QkFBVSxNQUFNLE1BQU07QUFBQSxZQUN4QixPQUFPO0FBQ0wsb0JBQU07QUFBQSxZQUNSO0FBQUEsVUFDRjtBQUdBLGNBQUksT0FBTyxZQUFZLGVBQWVBLFFBQU8sSUFBSSxnQkFBZ0IsV0FBVyxHQUFHO0FBQzdFLFlBQUFBLFFBQU8sSUFBSSxnQkFBZ0IsV0FBVyxFQUFFLEtBQUssT0FBTyxFQUFFLE1BQU0sS0FBSztBQUFBLFVBQ25FLE9BQU87QUFDTCxZQUFBQSxRQUFPLElBQUksZ0JBQWdCLGFBQWEsU0FBUyxLQUFLO0FBQUEsVUFDeEQ7QUFBQSxRQUNGO0FBT0EsWUFBSSxZQUFZLFNBQVMsTUFBTSxRQUFRO0FBRXJDLGNBQUksVUFBVSxDQUFDLEtBQUssV0FBVztBQUM3QixpQkFBSyxZQUFZLE9BQU87QUFBQSxVQUMxQjtBQUdBLGNBQUksT0FBTyxLQUFLLEtBQUssT0FBTyxFQUFFLFdBQVcsR0FBRztBQUMxQyxpQkFBSyxVQUFVLEVBQUMsV0FBVyxDQUFDLEdBQUcsS0FBSyxZQUFZLEdBQUksRUFBQztBQUFBLFVBQ3ZEO0FBR0EsY0FBSSxLQUFLLFdBQVcsVUFBVTtBQUM1QixpQkFBSyxTQUFTO0FBQ2QsaUJBQUssTUFBTSxNQUFNO0FBQ2pCLGlCQUFLLFdBQVc7QUFBQSxVQUNsQjtBQUFBLFFBQ0Y7QUFLQSxZQUFJLG9CQUFvQixXQUFXO0FBRWpDLGNBQUksQ0FBQ0EsUUFBTyxlQUFlO0FBQ3pCO0FBQUEsVUFDRjtBQUdBLGNBQUk7QUFDRixnQkFBSSxPQUFPLGlCQUFpQixhQUFhO0FBQ3ZDLGNBQUFBLFFBQU8sTUFBTSxJQUFJLGFBQWE7QUFBQSxZQUNoQyxXQUFXLE9BQU8sdUJBQXVCLGFBQWE7QUFDcEQsY0FBQUEsUUFBTyxNQUFNLElBQUksbUJBQW1CO0FBQUEsWUFDdEMsT0FBTztBQUNMLGNBQUFBLFFBQU8sZ0JBQWdCO0FBQUEsWUFDekI7QUFBQSxVQUNGLFNBQVEsR0FBRztBQUNULFlBQUFBLFFBQU8sZ0JBQWdCO0FBQUEsVUFDekI7QUFHQSxjQUFJLENBQUNBLFFBQU8sS0FBSztBQUNmLFlBQUFBLFFBQU8sZ0JBQWdCO0FBQUEsVUFDekI7QUFJQSxjQUFJLE1BQU8saUJBQWlCLEtBQUtBLFFBQU8sY0FBY0EsUUFBTyxXQUFXLFFBQVE7QUFDaEYsY0FBSSxhQUFhQSxRQUFPLGNBQWNBLFFBQU8sV0FBVyxXQUFXLE1BQU0sd0JBQXdCO0FBQ2pHLGNBQUksVUFBVSxhQUFhLFNBQVMsV0FBVyxDQUFDLEdBQUcsRUFBRSxJQUFJO0FBQ3pELGNBQUksT0FBTyxXQUFXLFVBQVUsR0FBRztBQUNqQyxnQkFBSSxTQUFTLFNBQVMsS0FBS0EsUUFBTyxjQUFjQSxRQUFPLFdBQVcsVUFBVSxZQUFZLENBQUM7QUFDekYsZ0JBQUlBLFFBQU8sY0FBYyxDQUFDLFFBQVE7QUFDaEMsY0FBQUEsUUFBTyxnQkFBZ0I7QUFBQSxZQUN6QjtBQUFBLFVBQ0Y7QUFHQSxjQUFJQSxRQUFPLGVBQWU7QUFDeEIsWUFBQUEsUUFBTyxhQUFjLE9BQU9BLFFBQU8sSUFBSSxlQUFlLGNBQWVBLFFBQU8sSUFBSSxlQUFlLElBQUlBLFFBQU8sSUFBSSxXQUFXO0FBQ3pILFlBQUFBLFFBQU8sV0FBVyxLQUFLLGVBQWVBLFFBQU8sU0FBUyxJQUFJQSxRQUFPLFNBQVNBLFFBQU8sSUFBSSxXQUFXO0FBQ2hHLFlBQUFBLFFBQU8sV0FBVyxRQUFRQSxRQUFPLElBQUksV0FBVztBQUFBLFVBQ2xEO0FBR0EsVUFBQUEsUUFBTyxPQUFPO0FBQUEsUUFDaEI7QUFHQSxZQUFJLE9BQU8sV0FBVyxjQUFjLE9BQU8sS0FBSztBQUM5QyxpQkFBTyxDQUFDLEdBQUcsV0FBVztBQUNwQixtQkFBTztBQUFBLGNBQ0wsUUFBUUE7QUFBQSxjQUNSLE1BQU1HO0FBQUEsWUFDUjtBQUFBLFVBQ0YsQ0FBQztBQUFBLFFBQ0g7QUFHQSxZQUFJLE9BQU8sWUFBWSxhQUFhO0FBQ2xDLGtCQUFRLFNBQVNIO0FBQ2pCLGtCQUFRLE9BQU9HO0FBQUEsUUFDakI7QUFHQSxZQUFJLE9BQU8sV0FBVyxhQUFhO0FBQ2pDLGlCQUFPLGVBQWVKO0FBQ3RCLGlCQUFPLFNBQVNDO0FBQ2hCLGlCQUFPLE9BQU9HO0FBQ2QsaUJBQU8sUUFBUUM7QUFBQSxRQUNqQixXQUFXLE9BQU8sV0FBVyxhQUFhO0FBQ3hDLGlCQUFPLGVBQWVMO0FBQ3RCLGlCQUFPLFNBQVNDO0FBQ2hCLGlCQUFPLE9BQU9HO0FBQ2QsaUJBQU8sUUFBUUM7QUFBQSxRQUNqQjtBQUFBLE1BQ0YsR0FBRztBQWVILE9BQUMsV0FBVztBQUVWO0FBR0EscUJBQWEsVUFBVSxPQUFPLENBQUMsR0FBRyxHQUFHLENBQUM7QUFDdEMscUJBQWEsVUFBVSxlQUFlLENBQUMsR0FBRyxHQUFHLElBQUksR0FBRyxHQUFHLENBQUM7QUFXeEQscUJBQWEsVUFBVSxTQUFTLFNBQVMsS0FBSztBQUM1QyxjQUFJLE9BQU87QUFHWCxjQUFJLENBQUMsS0FBSyxPQUFPLENBQUMsS0FBSyxJQUFJLFVBQVU7QUFDbkMsbUJBQU87QUFBQSxVQUNUO0FBR0EsbUJBQVMsSUFBRSxLQUFLLE9BQU8sU0FBTyxHQUFHLEtBQUcsR0FBRyxLQUFLO0FBQzFDLGlCQUFLLE9BQU8sQ0FBQyxFQUFFLE9BQU8sR0FBRztBQUFBLFVBQzNCO0FBRUEsaUJBQU87QUFBQSxRQUNUO0FBVUEscUJBQWEsVUFBVSxNQUFNLFNBQVMsR0FBRyxHQUFHLEdBQUc7QUFDN0MsY0FBSSxPQUFPO0FBR1gsY0FBSSxDQUFDLEtBQUssT0FBTyxDQUFDLEtBQUssSUFBSSxVQUFVO0FBQ25DLG1CQUFPO0FBQUEsVUFDVDtBQUdBLGNBQUssT0FBTyxNQUFNLFdBQVksS0FBSyxLQUFLLENBQUMsSUFBSTtBQUM3QyxjQUFLLE9BQU8sTUFBTSxXQUFZLEtBQUssS0FBSyxDQUFDLElBQUk7QUFFN0MsY0FBSSxPQUFPLE1BQU0sVUFBVTtBQUN6QixpQkFBSyxPQUFPLENBQUMsR0FBRyxHQUFHLENBQUM7QUFFcEIsZ0JBQUksT0FBTyxLQUFLLElBQUksU0FBUyxjQUFjLGFBQWE7QUFDdEQsbUJBQUssSUFBSSxTQUFTLFVBQVUsZ0JBQWdCLEtBQUssS0FBSyxDQUFDLEdBQUcsT0FBTyxJQUFJLGFBQWEsR0FBRztBQUNyRixtQkFBSyxJQUFJLFNBQVMsVUFBVSxnQkFBZ0IsS0FBSyxLQUFLLENBQUMsR0FBRyxPQUFPLElBQUksYUFBYSxHQUFHO0FBQ3JGLG1CQUFLLElBQUksU0FBUyxVQUFVLGdCQUFnQixLQUFLLEtBQUssQ0FBQyxHQUFHLE9BQU8sSUFBSSxhQUFhLEdBQUc7QUFBQSxZQUN2RixPQUFPO0FBQ0wsbUJBQUssSUFBSSxTQUFTLFlBQVksS0FBSyxLQUFLLENBQUMsR0FBRyxLQUFLLEtBQUssQ0FBQyxHQUFHLEtBQUssS0FBSyxDQUFDLENBQUM7QUFBQSxZQUN4RTtBQUFBLFVBQ0YsT0FBTztBQUNMLG1CQUFPLEtBQUs7QUFBQSxVQUNkO0FBRUEsaUJBQU87QUFBQSxRQUNUO0FBZ0JBLHFCQUFhLFVBQVUsY0FBYyxTQUFTLEdBQUcsR0FBRyxHQUFHLEtBQUssS0FBSyxLQUFLO0FBQ3BFLGNBQUksT0FBTztBQUdYLGNBQUksQ0FBQyxLQUFLLE9BQU8sQ0FBQyxLQUFLLElBQUksVUFBVTtBQUNuQyxtQkFBTztBQUFBLFVBQ1Q7QUFHQSxjQUFJLEtBQUssS0FBSztBQUNkLGNBQUssT0FBTyxNQUFNLFdBQVksR0FBRyxDQUFDLElBQUk7QUFDdEMsY0FBSyxPQUFPLE1BQU0sV0FBWSxHQUFHLENBQUMsSUFBSTtBQUN0QyxnQkFBTyxPQUFPLFFBQVEsV0FBWSxHQUFHLENBQUMsSUFBSTtBQUMxQyxnQkFBTyxPQUFPLFFBQVEsV0FBWSxHQUFHLENBQUMsSUFBSTtBQUMxQyxnQkFBTyxPQUFPLFFBQVEsV0FBWSxHQUFHLENBQUMsSUFBSTtBQUUxQyxjQUFJLE9BQU8sTUFBTSxVQUFVO0FBQ3pCLGlCQUFLLGVBQWUsQ0FBQyxHQUFHLEdBQUcsR0FBRyxLQUFLLEtBQUssR0FBRztBQUUzQyxnQkFBSSxPQUFPLEtBQUssSUFBSSxTQUFTLGFBQWEsYUFBYTtBQUNyRCxtQkFBSyxJQUFJLFNBQVMsU0FBUyxnQkFBZ0IsR0FBRyxPQUFPLElBQUksYUFBYSxHQUFHO0FBQ3pFLG1CQUFLLElBQUksU0FBUyxTQUFTLGdCQUFnQixHQUFHLE9BQU8sSUFBSSxhQUFhLEdBQUc7QUFDekUsbUJBQUssSUFBSSxTQUFTLFNBQVMsZ0JBQWdCLEdBQUcsT0FBTyxJQUFJLGFBQWEsR0FBRztBQUN6RSxtQkFBSyxJQUFJLFNBQVMsSUFBSSxnQkFBZ0IsS0FBSyxPQUFPLElBQUksYUFBYSxHQUFHO0FBQ3RFLG1CQUFLLElBQUksU0FBUyxJQUFJLGdCQUFnQixLQUFLLE9BQU8sSUFBSSxhQUFhLEdBQUc7QUFDdEUsbUJBQUssSUFBSSxTQUFTLElBQUksZ0JBQWdCLEtBQUssT0FBTyxJQUFJLGFBQWEsR0FBRztBQUFBLFlBQ3hFLE9BQU87QUFDTCxtQkFBSyxJQUFJLFNBQVMsZUFBZSxHQUFHLEdBQUcsR0FBRyxLQUFLLEtBQUssR0FBRztBQUFBLFlBQ3pEO0FBQUEsVUFDRixPQUFPO0FBQ0wsbUJBQU87QUFBQSxVQUNUO0FBRUEsaUJBQU87QUFBQSxRQUNUO0FBVUEsYUFBSyxVQUFVLE9BQVEsMEJBQVMsUUFBUTtBQUN0QyxpQkFBTyxTQUFTLEdBQUc7QUFDakIsZ0JBQUksT0FBTztBQUdYLGlCQUFLLGVBQWUsRUFBRSxlQUFlLENBQUMsR0FBRyxHQUFHLENBQUM7QUFDN0MsaUJBQUssVUFBVSxFQUFFLFVBQVU7QUFDM0IsaUJBQUssT0FBTyxFQUFFLE9BQU87QUFDckIsaUJBQUssY0FBYztBQUFBLGNBQ2pCLGdCQUFnQixPQUFPLEVBQUUsbUJBQW1CLGNBQWMsRUFBRSxpQkFBaUI7QUFBQSxjQUM3RSxnQkFBZ0IsT0FBTyxFQUFFLG1CQUFtQixjQUFjLEVBQUUsaUJBQWlCO0FBQUEsY0FDN0UsZUFBZSxPQUFPLEVBQUUsa0JBQWtCLGNBQWMsRUFBRSxnQkFBZ0I7QUFBQSxjQUMxRSxlQUFlLE9BQU8sRUFBRSxrQkFBa0IsY0FBYyxFQUFFLGdCQUFnQjtBQUFBLGNBQzFFLGFBQWEsT0FBTyxFQUFFLGdCQUFnQixjQUFjLEVBQUUsY0FBYztBQUFBLGNBQ3BFLGNBQWMsT0FBTyxFQUFFLGlCQUFpQixjQUFjLEVBQUUsZUFBZTtBQUFBLGNBQ3ZFLGFBQWEsT0FBTyxFQUFFLGdCQUFnQixjQUFjLEVBQUUsY0FBYztBQUFBLGNBQ3BFLGVBQWUsT0FBTyxFQUFFLGtCQUFrQixjQUFjLEVBQUUsZ0JBQWdCO0FBQUEsWUFDNUU7QUFHQSxpQkFBSyxZQUFZLEVBQUUsV0FBVyxDQUFDLEVBQUMsSUFBSSxFQUFFLFNBQVEsQ0FBQyxJQUFJLENBQUM7QUFDcEQsaUJBQUssU0FBUyxFQUFFLFFBQVEsQ0FBQyxFQUFDLElBQUksRUFBRSxNQUFLLENBQUMsSUFBSSxDQUFDO0FBQzNDLGlCQUFLLGlCQUFpQixFQUFFLGdCQUFnQixDQUFDLEVBQUMsSUFBSSxFQUFFLGNBQWEsQ0FBQyxJQUFJLENBQUM7QUFHbkUsbUJBQU8sT0FBTyxLQUFLLE1BQU0sQ0FBQztBQUFBLFVBQzVCO0FBQUEsUUFDRixHQUFHLEtBQUssVUFBVSxJQUFJO0FBUXRCLGFBQUssVUFBVSxTQUFTLFNBQVMsS0FBSyxJQUFJO0FBQ3hDLGNBQUksT0FBTztBQUdYLGNBQUksQ0FBQyxLQUFLLFdBQVc7QUFDbkIsbUJBQU87QUFBQSxVQUNUO0FBR0EsY0FBSSxLQUFLLFdBQVcsVUFBVTtBQUM1QixpQkFBSyxPQUFPLEtBQUs7QUFBQSxjQUNmLE9BQU87QUFBQSxjQUNQLFFBQVEsV0FBVztBQUNqQixxQkFBSyxPQUFPLEtBQUssRUFBRTtBQUFBLGNBQ3JCO0FBQUEsWUFDRixDQUFDO0FBRUQsbUJBQU87QUFBQSxVQUNUO0FBR0EsY0FBSSxhQUFjLE9BQU8sT0FBTyxJQUFJLHVCQUF1QixjQUFlLFlBQVk7QUFHdEYsY0FBSSxPQUFPLE9BQU8sYUFBYTtBQUU3QixnQkFBSSxPQUFPLFFBQVEsVUFBVTtBQUMzQixtQkFBSyxVQUFVO0FBQ2YsbUJBQUssT0FBTyxDQUFDLEtBQUssR0FBRyxDQUFDO0FBQUEsWUFDeEIsT0FBTztBQUNMLHFCQUFPLEtBQUs7QUFBQSxZQUNkO0FBQUEsVUFDRjtBQUdBLGNBQUksTUFBTSxLQUFLLGFBQWEsRUFBRTtBQUM5QixtQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUUvQixnQkFBSSxRQUFRLEtBQUssV0FBVyxJQUFJLENBQUMsQ0FBQztBQUVsQyxnQkFBSSxPQUFPO0FBQ1Qsa0JBQUksT0FBTyxRQUFRLFVBQVU7QUFDM0Isc0JBQU0sVUFBVTtBQUNoQixzQkFBTSxPQUFPLENBQUMsS0FBSyxHQUFHLENBQUM7QUFFdkIsb0JBQUksTUFBTSxPQUFPO0FBRWYsd0JBQU0sWUFBWSxlQUFlO0FBR2pDLHNCQUFJLENBQUMsTUFBTSxXQUFXLENBQUMsTUFBTSxRQUFRLEtBQUs7QUFDeEMsZ0NBQVksT0FBTyxVQUFVO0FBQUEsa0JBQy9CO0FBRUEsc0JBQUksZUFBZSxXQUFXO0FBQzVCLHdCQUFJLE9BQU8sTUFBTSxRQUFRLGNBQWMsYUFBYTtBQUNsRCw0QkFBTSxRQUFRLFVBQVUsZUFBZSxLQUFLLE9BQU8sSUFBSSxXQUFXO0FBQ2xFLDRCQUFNLFFBQVEsVUFBVSxlQUFlLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFDaEUsNEJBQU0sUUFBUSxVQUFVLGVBQWUsR0FBRyxPQUFPLElBQUksV0FBVztBQUFBLG9CQUNsRSxPQUFPO0FBQ0wsNEJBQU0sUUFBUSxZQUFZLEtBQUssR0FBRyxDQUFDO0FBQUEsb0JBQ3JDO0FBQUEsa0JBQ0YsT0FBTztBQUNMLDBCQUFNLFFBQVEsSUFBSSxlQUFlLEtBQUssT0FBTyxJQUFJLFdBQVc7QUFBQSxrQkFDOUQ7QUFBQSxnQkFDRjtBQUVBLHFCQUFLLE1BQU0sVUFBVSxNQUFNLEdBQUc7QUFBQSxjQUNoQyxPQUFPO0FBQ0wsdUJBQU8sTUFBTTtBQUFBLGNBQ2Y7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUVBLGlCQUFPO0FBQUEsUUFDVDtBQVVBLGFBQUssVUFBVSxNQUFNLFNBQVMsR0FBRyxHQUFHLEdBQUcsSUFBSTtBQUN6QyxjQUFJLE9BQU87QUFHWCxjQUFJLENBQUMsS0FBSyxXQUFXO0FBQ25CLG1CQUFPO0FBQUEsVUFDVDtBQUdBLGNBQUksS0FBSyxXQUFXLFVBQVU7QUFDNUIsaUJBQUssT0FBTyxLQUFLO0FBQUEsY0FDZixPQUFPO0FBQUEsY0FDUCxRQUFRLFdBQVc7QUFDakIscUJBQUssSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsY0FDdEI7QUFBQSxZQUNGLENBQUM7QUFFRCxtQkFBTztBQUFBLFVBQ1Q7QUFHQSxjQUFLLE9BQU8sTUFBTSxXQUFZLElBQUk7QUFDbEMsY0FBSyxPQUFPLE1BQU0sV0FBWSxPQUFPO0FBR3JDLGNBQUksT0FBTyxPQUFPLGFBQWE7QUFFN0IsZ0JBQUksT0FBTyxNQUFNLFVBQVU7QUFDekIsbUJBQUssT0FBTyxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQUEsWUFDdEIsT0FBTztBQUNMLHFCQUFPLEtBQUs7QUFBQSxZQUNkO0FBQUEsVUFDRjtBQUdBLGNBQUksTUFBTSxLQUFLLGFBQWEsRUFBRTtBQUM5QixtQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUUvQixnQkFBSSxRQUFRLEtBQUssV0FBVyxJQUFJLENBQUMsQ0FBQztBQUVsQyxnQkFBSSxPQUFPO0FBQ1Qsa0JBQUksT0FBTyxNQUFNLFVBQVU7QUFDekIsc0JBQU0sT0FBTyxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBRXJCLG9CQUFJLE1BQU0sT0FBTztBQUVmLHNCQUFJLENBQUMsTUFBTSxXQUFXLE1BQU0sUUFBUSxLQUFLO0FBQ3ZDLGdDQUFZLE9BQU8sU0FBUztBQUFBLGtCQUM5QjtBQUVBLHNCQUFJLE9BQU8sTUFBTSxRQUFRLGNBQWMsYUFBYTtBQUNsRCwwQkFBTSxRQUFRLFVBQVUsZUFBZSxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQ2hFLDBCQUFNLFFBQVEsVUFBVSxlQUFlLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFDaEUsMEJBQU0sUUFBUSxVQUFVLGVBQWUsR0FBRyxPQUFPLElBQUksV0FBVztBQUFBLGtCQUNsRSxPQUFPO0FBQ0wsMEJBQU0sUUFBUSxZQUFZLEdBQUcsR0FBRyxDQUFDO0FBQUEsa0JBQ25DO0FBQUEsZ0JBQ0Y7QUFFQSxxQkFBSyxNQUFNLE9BQU8sTUFBTSxHQUFHO0FBQUEsY0FDN0IsT0FBTztBQUNMLHVCQUFPLE1BQU07QUFBQSxjQUNmO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFFQSxpQkFBTztBQUFBLFFBQ1Q7QUFZQSxhQUFLLFVBQVUsY0FBYyxTQUFTLEdBQUcsR0FBRyxHQUFHLElBQUk7QUFDakQsY0FBSSxPQUFPO0FBR1gsY0FBSSxDQUFDLEtBQUssV0FBVztBQUNuQixtQkFBTztBQUFBLFVBQ1Q7QUFHQSxjQUFJLEtBQUssV0FBVyxVQUFVO0FBQzVCLGlCQUFLLE9BQU8sS0FBSztBQUFBLGNBQ2YsT0FBTztBQUFBLGNBQ1AsUUFBUSxXQUFXO0FBQ2pCLHFCQUFLLFlBQVksR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLGNBQzlCO0FBQUEsWUFDRixDQUFDO0FBRUQsbUJBQU87QUFBQSxVQUNUO0FBR0EsY0FBSyxPQUFPLE1BQU0sV0FBWSxLQUFLLGFBQWEsQ0FBQyxJQUFJO0FBQ3JELGNBQUssT0FBTyxNQUFNLFdBQVksS0FBSyxhQUFhLENBQUMsSUFBSTtBQUdyRCxjQUFJLE9BQU8sT0FBTyxhQUFhO0FBRTdCLGdCQUFJLE9BQU8sTUFBTSxVQUFVO0FBQ3pCLG1CQUFLLGVBQWUsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUFBLFlBQzlCLE9BQU87QUFDTCxxQkFBTyxLQUFLO0FBQUEsWUFDZDtBQUFBLFVBQ0Y7QUFHQSxjQUFJLE1BQU0sS0FBSyxhQUFhLEVBQUU7QUFDOUIsbUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFFL0IsZ0JBQUksUUFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFbEMsZ0JBQUksT0FBTztBQUNULGtCQUFJLE9BQU8sTUFBTSxVQUFVO0FBQ3pCLHNCQUFNLGVBQWUsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUU3QixvQkFBSSxNQUFNLE9BQU87QUFFZixzQkFBSSxDQUFDLE1BQU0sU0FBUztBQUVsQix3QkFBSSxDQUFDLE1BQU0sTUFBTTtBQUNmLDRCQUFNLE9BQU8sS0FBSyxRQUFRLENBQUMsR0FBRyxHQUFHLElBQUk7QUFBQSxvQkFDdkM7QUFFQSxnQ0FBWSxPQUFPLFNBQVM7QUFBQSxrQkFDOUI7QUFFQSxzQkFBSSxPQUFPLE1BQU0sUUFBUSxpQkFBaUIsYUFBYTtBQUNyRCwwQkFBTSxRQUFRLGFBQWEsZUFBZSxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQ25FLDBCQUFNLFFBQVEsYUFBYSxlQUFlLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFDbkUsMEJBQU0sUUFBUSxhQUFhLGVBQWUsR0FBRyxPQUFPLElBQUksV0FBVztBQUFBLGtCQUNyRSxPQUFPO0FBQ0wsMEJBQU0sUUFBUSxlQUFlLEdBQUcsR0FBRyxDQUFDO0FBQUEsa0JBQ3RDO0FBQUEsZ0JBQ0Y7QUFFQSxxQkFBSyxNQUFNLGVBQWUsTUFBTSxHQUFHO0FBQUEsY0FDckMsT0FBTztBQUNMLHVCQUFPLE1BQU07QUFBQSxjQUNmO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFFQSxpQkFBTztBQUFBLFFBQ1Q7QUFnQ0EsYUFBSyxVQUFVLGFBQWEsV0FBVztBQUNyQyxjQUFJLE9BQU87QUFDWCxjQUFJLE9BQU87QUFDWCxjQUFJLEdBQUcsSUFBSTtBQUdYLGNBQUksQ0FBQyxLQUFLLFdBQVc7QUFDbkIsbUJBQU87QUFBQSxVQUNUO0FBR0EsY0FBSSxLQUFLLFdBQVcsR0FBRztBQUVyQixtQkFBTyxLQUFLO0FBQUEsVUFDZCxXQUFXLEtBQUssV0FBVyxHQUFHO0FBQzVCLGdCQUFJLE9BQU8sS0FBSyxDQUFDLE1BQU0sVUFBVTtBQUMvQixrQkFBSSxLQUFLLENBQUM7QUFHVixrQkFBSSxPQUFPLE9BQU8sYUFBYTtBQUM3QixvQkFBSSxDQUFDLEVBQUUsWUFBWTtBQUNqQixvQkFBRSxhQUFhO0FBQUEsb0JBQ2IsZ0JBQWdCLEVBQUU7QUFBQSxvQkFDbEIsZ0JBQWdCLEVBQUU7QUFBQSxvQkFDbEIsZUFBZSxFQUFFO0FBQUEsb0JBQ2pCLGVBQWUsRUFBRTtBQUFBLG9CQUNqQixhQUFhLEVBQUU7QUFBQSxvQkFDZixhQUFhLEVBQUU7QUFBQSxvQkFDZixlQUFlLEVBQUU7QUFBQSxvQkFDakIsY0FBYyxFQUFFO0FBQUEsa0JBQ2xCO0FBQUEsZ0JBQ0Y7QUFFQSxxQkFBSyxjQUFjO0FBQUEsa0JBQ2pCLGdCQUFnQixPQUFPLEVBQUUsV0FBVyxtQkFBbUIsY0FBYyxFQUFFLFdBQVcsaUJBQWlCLEtBQUs7QUFBQSxrQkFDeEcsZ0JBQWdCLE9BQU8sRUFBRSxXQUFXLG1CQUFtQixjQUFjLEVBQUUsV0FBVyxpQkFBaUIsS0FBSztBQUFBLGtCQUN4RyxlQUFlLE9BQU8sRUFBRSxXQUFXLGtCQUFrQixjQUFjLEVBQUUsV0FBVyxnQkFBZ0IsS0FBSztBQUFBLGtCQUNyRyxlQUFlLE9BQU8sRUFBRSxXQUFXLGtCQUFrQixjQUFjLEVBQUUsV0FBVyxnQkFBZ0IsS0FBSztBQUFBLGtCQUNyRyxhQUFhLE9BQU8sRUFBRSxXQUFXLGdCQUFnQixjQUFjLEVBQUUsV0FBVyxjQUFjLEtBQUs7QUFBQSxrQkFDL0YsYUFBYSxPQUFPLEVBQUUsV0FBVyxnQkFBZ0IsY0FBYyxFQUFFLFdBQVcsY0FBYyxLQUFLO0FBQUEsa0JBQy9GLGVBQWUsT0FBTyxFQUFFLFdBQVcsa0JBQWtCLGNBQWMsRUFBRSxXQUFXLGdCQUFnQixLQUFLO0FBQUEsa0JBQ3JHLGNBQWMsT0FBTyxFQUFFLFdBQVcsaUJBQWlCLGNBQWMsRUFBRSxXQUFXLGVBQWUsS0FBSztBQUFBLGdCQUNwRztBQUFBLGNBQ0Y7QUFBQSxZQUNGLE9BQU87QUFFTCxzQkFBUSxLQUFLLFdBQVcsU0FBUyxLQUFLLENBQUMsR0FBRyxFQUFFLENBQUM7QUFDN0MscUJBQU8sUUFBUSxNQUFNLGNBQWMsS0FBSztBQUFBLFlBQzFDO0FBQUEsVUFDRixXQUFXLEtBQUssV0FBVyxHQUFHO0FBQzVCLGdCQUFJLEtBQUssQ0FBQztBQUNWLGlCQUFLLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRTtBQUFBLFVBQzNCO0FBR0EsY0FBSSxNQUFNLEtBQUssYUFBYSxFQUFFO0FBQzlCLG1CQUFTLElBQUUsR0FBRyxJQUFFLElBQUksUUFBUSxLQUFLO0FBQy9CLG9CQUFRLEtBQUssV0FBVyxJQUFJLENBQUMsQ0FBQztBQUU5QixnQkFBSSxPQUFPO0FBRVQsa0JBQUksS0FBSyxNQUFNO0FBQ2YsbUJBQUs7QUFBQSxnQkFDSCxnQkFBZ0IsT0FBTyxFQUFFLG1CQUFtQixjQUFjLEVBQUUsaUJBQWlCLEdBQUc7QUFBQSxnQkFDaEYsZ0JBQWdCLE9BQU8sRUFBRSxtQkFBbUIsY0FBYyxFQUFFLGlCQUFpQixHQUFHO0FBQUEsZ0JBQ2hGLGVBQWUsT0FBTyxFQUFFLGtCQUFrQixjQUFjLEVBQUUsZ0JBQWdCLEdBQUc7QUFBQSxnQkFDN0UsZUFBZSxPQUFPLEVBQUUsa0JBQWtCLGNBQWMsRUFBRSxnQkFBZ0IsR0FBRztBQUFBLGdCQUM3RSxhQUFhLE9BQU8sRUFBRSxnQkFBZ0IsY0FBYyxFQUFFLGNBQWMsR0FBRztBQUFBLGdCQUN2RSxhQUFhLE9BQU8sRUFBRSxnQkFBZ0IsY0FBYyxFQUFFLGNBQWMsR0FBRztBQUFBLGdCQUN2RSxlQUFlLE9BQU8sRUFBRSxrQkFBa0IsY0FBYyxFQUFFLGdCQUFnQixHQUFHO0FBQUEsZ0JBQzdFLGNBQWMsT0FBTyxFQUFFLGlCQUFpQixjQUFjLEVBQUUsZUFBZSxHQUFHO0FBQUEsY0FDNUU7QUFHQSxrQkFBSSxTQUFTLE1BQU07QUFDbkIsa0JBQUksQ0FBQyxRQUFRO0FBRVgsb0JBQUksQ0FBQyxNQUFNLE1BQU07QUFDZix3QkFBTSxPQUFPLEtBQUssUUFBUSxDQUFDLEdBQUcsR0FBRyxJQUFJO0FBQUEsZ0JBQ3ZDO0FBR0EsNEJBQVksT0FBTyxTQUFTO0FBQzVCLHlCQUFTLE1BQU07QUFBQSxjQUNqQjtBQUdBLHFCQUFPLGlCQUFpQixHQUFHO0FBQzNCLHFCQUFPLGlCQUFpQixHQUFHO0FBQzNCLHFCQUFPLGdCQUFnQixHQUFHO0FBQzFCLHFCQUFPLGdCQUFnQixHQUFHO0FBQzFCLHFCQUFPLGNBQWMsR0FBRztBQUN4QixxQkFBTyxjQUFjLEdBQUc7QUFDeEIscUJBQU8sZ0JBQWdCLEdBQUc7QUFDMUIscUJBQU8sZUFBZSxHQUFHO0FBQUEsWUFDM0I7QUFBQSxVQUNGO0FBRUEsaUJBQU87QUFBQSxRQUNUO0FBVUEsY0FBTSxVQUFVLE9BQVEsMEJBQVMsUUFBUTtBQUN2QyxpQkFBTyxXQUFXO0FBQ2hCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUs7QUFHbEIsaUJBQUssZUFBZSxPQUFPO0FBQzNCLGlCQUFLLFVBQVUsT0FBTztBQUN0QixpQkFBSyxPQUFPLE9BQU87QUFDbkIsaUJBQUssY0FBYyxPQUFPO0FBRzFCLG1CQUFPLEtBQUssSUFBSTtBQUdoQixnQkFBSSxLQUFLLFNBQVM7QUFDaEIscUJBQU8sT0FBTyxLQUFLLE9BQU87QUFBQSxZQUM1QixXQUFXLEtBQUssTUFBTTtBQUNwQixxQkFBTyxJQUFJLEtBQUssS0FBSyxDQUFDLEdBQUcsS0FBSyxLQUFLLENBQUMsR0FBRyxLQUFLLEtBQUssQ0FBQyxHQUFHLEtBQUssR0FBRztBQUFBLFlBQy9EO0FBQUEsVUFDRjtBQUFBLFFBQ0YsR0FBRyxNQUFNLFVBQVUsSUFBSTtBQU92QixjQUFNLFVBQVUsUUFBUywwQkFBUyxRQUFRO0FBQ3hDLGlCQUFPLFdBQVc7QUFDaEIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFNBQVMsS0FBSztBQUdsQixpQkFBSyxlQUFlLE9BQU87QUFDM0IsaUJBQUssVUFBVSxPQUFPO0FBQ3RCLGlCQUFLLE9BQU8sT0FBTztBQUNuQixpQkFBSyxjQUFjLE9BQU87QUFHMUIsZ0JBQUksS0FBSyxTQUFTO0FBQ2hCLHFCQUFPLE9BQU8sS0FBSyxPQUFPO0FBQUEsWUFDNUIsV0FBVyxLQUFLLE1BQU07QUFDcEIscUJBQU8sSUFBSSxLQUFLLEtBQUssQ0FBQyxHQUFHLEtBQUssS0FBSyxDQUFDLEdBQUcsS0FBSyxLQUFLLENBQUMsR0FBRyxLQUFLLEdBQUc7QUFBQSxZQUMvRCxXQUFXLEtBQUssU0FBUztBQUV2QixtQkFBSyxRQUFRLFdBQVcsQ0FBQztBQUN6QixtQkFBSyxVQUFVO0FBQ2YscUJBQU8sZUFBZSxJQUFJO0FBQUEsWUFDNUI7QUFHQSxtQkFBTyxPQUFPLEtBQUssSUFBSTtBQUFBLFVBQ3pCO0FBQUEsUUFDRixHQUFHLE1BQU0sVUFBVSxLQUFLO0FBVXhCLFlBQUksY0FBYyxTQUFTLE9BQU8sTUFBTTtBQUN0QyxpQkFBTyxRQUFRO0FBR2YsY0FBSSxTQUFTLFdBQVc7QUFDdEIsa0JBQU0sVUFBVSxPQUFPLElBQUksYUFBYTtBQUN4QyxrQkFBTSxRQUFRLGlCQUFpQixNQUFNLFlBQVk7QUFDakQsa0JBQU0sUUFBUSxpQkFBaUIsTUFBTSxZQUFZO0FBQ2pELGtCQUFNLFFBQVEsZ0JBQWdCLE1BQU0sWUFBWTtBQUNoRCxrQkFBTSxRQUFRLGdCQUFnQixNQUFNLFlBQVk7QUFDaEQsa0JBQU0sUUFBUSxjQUFjLE1BQU0sWUFBWTtBQUM5QyxrQkFBTSxRQUFRLGNBQWMsTUFBTSxZQUFZO0FBQzlDLGtCQUFNLFFBQVEsZ0JBQWdCLE1BQU0sWUFBWTtBQUNoRCxrQkFBTSxRQUFRLGVBQWUsTUFBTSxZQUFZO0FBRS9DLGdCQUFJLE9BQU8sTUFBTSxRQUFRLGNBQWMsYUFBYTtBQUNsRCxvQkFBTSxRQUFRLFVBQVUsZUFBZSxNQUFNLEtBQUssQ0FBQyxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQzVFLG9CQUFNLFFBQVEsVUFBVSxlQUFlLE1BQU0sS0FBSyxDQUFDLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFDNUUsb0JBQU0sUUFBUSxVQUFVLGVBQWUsTUFBTSxLQUFLLENBQUMsR0FBRyxPQUFPLElBQUksV0FBVztBQUFBLFlBQzlFLE9BQU87QUFDTCxvQkFBTSxRQUFRLFlBQVksTUFBTSxLQUFLLENBQUMsR0FBRyxNQUFNLEtBQUssQ0FBQyxHQUFHLE1BQU0sS0FBSyxDQUFDLENBQUM7QUFBQSxZQUN2RTtBQUVBLGdCQUFJLE9BQU8sTUFBTSxRQUFRLGlCQUFpQixhQUFhO0FBQ3JELG9CQUFNLFFBQVEsYUFBYSxlQUFlLE1BQU0sYUFBYSxDQUFDLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFDdkYsb0JBQU0sUUFBUSxhQUFhLGVBQWUsTUFBTSxhQUFhLENBQUMsR0FBRyxPQUFPLElBQUksV0FBVztBQUN2RixvQkFBTSxRQUFRLGFBQWEsZUFBZSxNQUFNLGFBQWEsQ0FBQyxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQUEsWUFDekYsT0FBTztBQUNMLG9CQUFNLFFBQVEsZUFBZSxNQUFNLGFBQWEsQ0FBQyxHQUFHLE1BQU0sYUFBYSxDQUFDLEdBQUcsTUFBTSxhQUFhLENBQUMsQ0FBQztBQUFBLFlBQ2xHO0FBQUEsVUFDRixPQUFPO0FBQ0wsa0JBQU0sVUFBVSxPQUFPLElBQUksbUJBQW1CO0FBQzlDLGtCQUFNLFFBQVEsSUFBSSxlQUFlLE1BQU0sU0FBUyxPQUFPLElBQUksV0FBVztBQUFBLFVBQ3hFO0FBRUEsZ0JBQU0sUUFBUSxRQUFRLE1BQU0sS0FBSztBQUdqQyxjQUFJLENBQUMsTUFBTSxTQUFTO0FBQ2xCLGtCQUFNLFFBQVEsTUFBTSxNQUFNLEtBQUssSUFBSSxFQUFFLEtBQUssTUFBTSxLQUFLLElBQUk7QUFBQSxVQUMzRDtBQUFBLFFBQ0Y7QUFBQSxNQUNGLEdBQUc7QUFBQTtBQUFBOzs7QUMvcUdILHNCQUE2QjtBQWlCN0IsTUFBTSxZQUFvRjtBQUFBLElBQ3hGLGNBQWMsRUFBRSxLQUFLLGlDQUFpQyxRQUFRLE1BQU0sYUFBYSxLQUFLO0FBQUEsSUFDdEYsV0FBVyxFQUFFLEtBQUssOEJBQThCLFFBQVEsTUFBTSxhQUFhLEtBQUs7QUFBQSxJQUNoRixXQUFXLEVBQUUsS0FBSyw4QkFBOEIsUUFBUSxNQUFNLGFBQWEsS0FBSztBQUFBLElBQ2hGLFdBQVcsRUFBRSxLQUFLLDhCQUE4QixRQUFRLE1BQU0sYUFBYSxLQUFLO0FBQUEsSUFDaEYsWUFBWSxFQUFFLEtBQUssK0JBQStCLFFBQVEsTUFBTSxhQUFhLEtBQUs7QUFBQSxJQUNsRixZQUFZLEVBQUUsS0FBSywrQkFBK0IsUUFBUSxNQUFNLGFBQWEsS0FBSztBQUFBLElBQ2xGLGNBQWMsRUFBRSxLQUFLLGlDQUFpQyxRQUFRLEtBQUs7QUFBQSxJQUNuRSxNQUFNLEVBQUUsS0FBSyx5QkFBeUIsUUFBUSxNQUFNLGFBQWEsS0FBSztBQUFBLElBQ3RFLGlCQUFpQixFQUFFLEtBQUssb0NBQW9DLFFBQVEsS0FBSztBQUFBLElBQ3pFLFlBQVksRUFBRSxLQUFLLCtCQUErQixRQUFRLEtBQUs7QUFBQSxJQUMvRCxXQUFXLEVBQUUsS0FBSyw4QkFBOEIsUUFBUSxLQUFLO0FBQUEsSUFDN0QsV0FBVyxFQUFFLEtBQUssOEJBQThCLFFBQVEsS0FBSztBQUFBLElBQzdELGNBQWMsRUFBRSxLQUFLLGlDQUFpQyxRQUFRLE1BQU0sYUFBYSxLQUFLO0FBQUEsRUFDeEY7QUFFTyxNQUFNLGVBQU4sTUFBbUI7QUFBQSxJQUNoQixNQUFtQjtBQUFBLElBQ25CLE1BQXNDLENBQUM7QUFBQSxJQUN2QyxRQUFRO0FBQUEsSUFDUixXQUFXO0FBQUEsSUFDWCxjQUFjO0FBQUEsSUFFZixLQUFLLGNBQTZCO0FBQ3ZDLFdBQUssUUFBUTtBQUNiLDJCQUFPLEtBQUssS0FBSyxLQUFLO0FBQ3RCLFVBQUksS0FBSyxZQUFhO0FBQ3RCLFdBQUssY0FBYztBQUVuQixXQUFLLE1BQU0sSUFBSSxtQkFBSztBQUFBLFFBQ2xCLEtBQUssQ0FBQyw2QkFBNkI7QUFBQSxRQUNuQyxNQUFNO0FBQUEsUUFDTixRQUFRO0FBQUEsUUFDUixTQUFTO0FBQUEsTUFDWCxDQUFDO0FBRUQsTUFBQyxPQUFPLEtBQUssU0FBUyxFQUFnQixRQUFRLENBQUMsUUFBUTtBQUNyRCxjQUFNLE1BQU0sVUFBVSxHQUFHO0FBQ3pCLGFBQUssSUFBSSxHQUFHLElBQUksSUFBSSxtQkFBSztBQUFBLFVBQ3ZCLEtBQUssQ0FBQyxJQUFJLEdBQUc7QUFBQSxVQUNiLFFBQVEsSUFBSTtBQUFBLFVBQ1osU0FBUztBQUFBLFFBQ1gsQ0FBQztBQUFBLE1BQ0gsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLFNBQWU7QUFDcEIsVUFBSSxLQUFLLFNBQVU7QUFDbkIsV0FBSyxXQUFXO0FBQ2hCLFVBQUk7QUFDRixZQUFJLHFCQUFPLE9BQU8scUJBQU8sSUFBSSxVQUFVLGFBQWE7QUFDbEQsK0JBQU8sSUFBSSxPQUFPLEVBQUUsTUFBTSxNQUFNO0FBQUEsVUFBQyxDQUFDO0FBQUEsUUFDcEM7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQ0EsVUFBSSxLQUFLLE9BQU8sQ0FBQyxLQUFLLElBQUksUUFBUSxHQUFHO0FBQ25DLFlBQUk7QUFDRixlQUFLLElBQUksS0FBSztBQUFBLFFBQ2hCLFFBQVE7QUFBQSxRQUVSO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLEtBQUssTUFBcUI7QUFDL0IsVUFBSSxDQUFDLEtBQUssWUFBWSxLQUFLLE1BQU87QUFDbEMsWUFBTSxRQUFRLEtBQUssSUFBSSxJQUFJO0FBQzNCLFVBQUksQ0FBQyxNQUFPO0FBQ1osVUFBSTtBQUNGLGNBQU0sS0FBSyxNQUFNLEtBQUs7QUFDdEIsY0FBTSxTQUFTLFVBQVUsSUFBSSxFQUFFO0FBQy9CLFlBQUksVUFBVSxPQUFPLE9BQU8sVUFBVTtBQUNwQyxnQkFBTSxPQUFPLEtBQUssS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLO0FBQzNDLGdCQUFNLEtBQUssTUFBTSxFQUFFO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUFBLElBRU8sU0FBUyxPQUFzQjtBQUNwQyxXQUFLLFFBQVE7QUFDYiwyQkFBTyxLQUFLLEtBQUssS0FBSztBQUFBLElBQ3hCO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxhQUFzQjtBQUMzQixXQUFLLFNBQVMsQ0FBQyxLQUFLLEtBQUs7QUFDekIsVUFBSSxDQUFDLEtBQUssT0FBTztBQUNmLGFBQUssT0FBTztBQUNaLGFBQUssS0FBSyxjQUFjO0FBQUEsTUFDMUI7QUFDQSxhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsRUFDRjs7O0FDakhPLE1BQU0sZ0JBQXNDO0FBQUEsSUFDakQsUUFBUTtBQUFBLElBQ1IsUUFBUTtBQUFBLElBQ1IsVUFBVTtBQUFBLElBQ1YsT0FBTztBQUFBLEVBQ1Q7QUFFTyxNQUFNLGNBQW9DO0FBQUEsSUFDL0MsUUFBUTtBQUFBLElBQ1IsUUFBUTtBQUFBLElBQ1IsVUFBVTtBQUFBLElBQ1YsT0FBTztBQUFBLEVBQ1Q7QUFFTyxNQUFNLGFBQW1DO0FBQUEsSUFDOUMsUUFBUTtBQUFBLElBQ1IsUUFBUTtBQUFBLElBQ1IsVUFBVTtBQUFBLElBQ1YsT0FBTztBQUFBLEVBQ1Q7QUFFTyxNQUFNLFFBQWdCLENBQUMsVUFBVSxVQUFVLFlBQVksT0FBTztBQUM5RCxNQUFNLFFBQWdCLENBQUMsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUVqRSxXQUFTLFlBQVksTUFBb0I7QUFDOUMsWUFBUSxNQUFNO0FBQUEsTUFDWixLQUFLO0FBQ0gsZUFBTztBQUFBLE1BQ1QsS0FBSztBQUNILGVBQU87QUFBQSxNQUNULEtBQUs7QUFDSCxlQUFPO0FBQUEsTUFDVCxLQUFLO0FBQ0gsZUFBTztBQUFBLE1BQ1Q7QUFDRSxlQUFPLE9BQU8sSUFBSTtBQUFBLElBQ3RCO0FBQUEsRUFDRjtBQUVPLFdBQVMsZUFBZSxNQUFvQjtBQUNqRCxZQUFRLE1BQU07QUFBQSxNQUNaLEtBQUs7QUFDSCxlQUFPO0FBQUEsTUFDVCxLQUFLO0FBQ0gsZUFBTztBQUFBLE1BQ1QsS0FBSztBQUNILGVBQU87QUFBQSxNQUNULEtBQUs7QUFDSCxlQUFPO0FBQUEsTUFDVDtBQUNFLGVBQU8sT0FBTyxJQUFJO0FBQUEsSUFDdEI7QUFBQSxFQUNGO0FBRU8sV0FBUyxhQUFxQjtBQUNuQyxVQUFNLE9BQWUsQ0FBQztBQUN0QixlQUFXLFFBQVEsT0FBTztBQUN4QixpQkFBVyxRQUFRLE9BQU87QUFDeEIsYUFBSyxLQUFLLEVBQUUsTUFBTSxNQUFNLElBQUksR0FBRyxJQUFJLElBQUksSUFBSSxHQUFHLENBQUM7QUFBQSxNQUNqRDtBQUFBLElBQ0Y7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUVPLFdBQVMsWUFBWSxNQUFjLE1BQW9CLEtBQUssUUFBZ0I7QUFDakYsVUFBTSxPQUFPLEtBQUssTUFBTTtBQUN4QixhQUFTLElBQUksS0FBSyxTQUFTLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDeEMsWUFBTSxJQUFJLEtBQUssTUFBTSxJQUFJLEtBQUssSUFBSSxFQUFFO0FBQ3BDLFlBQU0sTUFBTSxLQUFLLENBQUM7QUFDbEIsV0FBSyxDQUFDLElBQUksS0FBSyxDQUFDO0FBQ2hCLFdBQUssQ0FBQyxJQUFJO0FBQUEsSUFDWjtBQUNBLFdBQU87QUFBQSxFQUNUO0FBRUEsV0FBUyxlQUFlLE9BQXFCO0FBQzNDLFFBQUksT0FBTyxNQUFNLENBQUMsRUFBRTtBQUNwQixhQUFTLElBQUksR0FBRyxJQUFJLE1BQU0sUUFBUSxLQUFLO0FBQ3JDLFVBQUksY0FBYyxNQUFNLENBQUMsRUFBRSxJQUFJLElBQUksY0FBYyxJQUFJLEdBQUc7QUFDdEQsZUFBTyxNQUFNLENBQUMsRUFBRTtBQUFBLE1BQ2xCO0FBQUEsSUFDRjtBQUNBLFdBQU87QUFBQSxFQUNUO0FBYU8sV0FBUyxhQUFhLE9BQStCO0FBQzFELFFBQUksTUFBTSxXQUFXLEdBQUc7QUFDdEIsWUFBTSxJQUFJLE1BQU0seUJBQXlCLE1BQU0sTUFBTSxFQUFFO0FBQUEsSUFDekQ7QUFHQSxVQUFNLFNBQVMsTUFBTSxNQUFNLEVBQUUsS0FBSyxDQUFDLEdBQUcsTUFBTTtBQUMxQyxVQUFJLEVBQUUsU0FBUyxFQUFFLEtBQU0sUUFBTyxFQUFFLE9BQU8sRUFBRTtBQUN6QyxhQUFPLGNBQWMsRUFBRSxJQUFJLElBQUksY0FBYyxFQUFFLElBQUk7QUFBQSxJQUNyRCxDQUFDO0FBRUQsVUFBTSxDQUFDLElBQUksSUFBSSxFQUFFLElBQUk7QUFDckIsVUFBTSxLQUFLLEdBQUc7QUFDZCxVQUFNLEtBQUssR0FBRztBQUNkLFVBQU0sS0FBSyxHQUFHO0FBRWQsVUFBTSxVQUFVLEdBQUcsU0FBUyxHQUFHLFFBQVEsR0FBRyxTQUFTLEdBQUc7QUFDdEQsVUFBTSxTQUFTLE9BQU8sTUFBTSxPQUFPO0FBR25DLFFBQUksZUFBZTtBQUNuQixRQUFJLGFBQWE7QUFDakIsUUFBSSxPQUFPLE1BQU0sT0FBTyxNQUFNLE9BQU8sSUFBSTtBQUN2QyxtQkFBYTtBQUNiLHFCQUFlO0FBQUEsSUFDakIsV0FBVyxPQUFPLE1BQU0sT0FBTyxLQUFLLE9BQU8sR0FBRztBQUM1QyxtQkFBYTtBQUNiLHFCQUFlO0FBQUEsSUFDakIsV0FBVyxLQUFLLE1BQU0sTUFBTSxLQUFLLE1BQU0sSUFBSTtBQUN6QyxtQkFBYTtBQUNiLHFCQUFlO0FBQUEsSUFDakI7QUFHQSxVQUFNLGtCQUFrQixNQUNyQixJQUFJLENBQUMsTUFBTSxjQUFjLEVBQUUsSUFBSSxDQUFDLEVBQ2hDLEtBQUssQ0FBQyxHQUFHLE1BQU0sSUFBSSxDQUFDO0FBQ3ZCLFVBQU0sY0FBYyxlQUFlLEtBQUs7QUFFeEMsUUFBSSxRQUFRO0FBQ1YsWUFBTUMsWUFBVyxRQUFTLEtBQUssS0FBSyxLQUFNO0FBQzFDLGFBQU87QUFBQSxRQUNMO0FBQUEsUUFDQSxjQUFjO0FBQUEsUUFDZCxhQUFhLFdBQVcsZUFBZSxFQUFFLENBQUM7QUFBQSxRQUMxQyxZQUFZLENBQUMsRUFBRTtBQUFBLFFBQ2YsWUFBWTtBQUFBLFFBQ1o7QUFBQSxRQUNBLFVBQUFBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxRQUFJLGNBQWMsU0FBUztBQUN6QixZQUFNLFdBQ0osaUJBQWlCLEtBQ2IsVUFDQSxpQkFBaUIsS0FDZixVQUNBLEdBQUcsWUFBWSxFQUFFLENBQUMsSUFBSSxZQUFZLEVBQUUsQ0FBQyxJQUFJLFlBQVksRUFBRSxDQUFDO0FBQ2hFLFlBQU1BLFlBQVcsUUFBUyxlQUFlLEtBQUssS0FBTTtBQUNwRCxhQUFPO0FBQUEsUUFDTDtBQUFBLFFBQ0EsY0FBYztBQUFBLFFBQ2QsYUFBYSxrQkFBa0IsUUFBUSxJQUFJLFlBQVksR0FBRyxJQUFJLENBQUM7QUFBQSxRQUMvRCxZQUFZLENBQUMsWUFBWTtBQUFBLFFBQ3pCLFlBQVksQ0FBQyxjQUFjLEdBQUcsSUFBSSxDQUFDO0FBQUEsUUFDbkMsYUFBYSxHQUFHO0FBQUEsUUFDaEIsVUFBQUE7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUVBLFFBQUksWUFBWTtBQUNkLFlBQU0sV0FDSixpQkFBaUIsS0FDYixVQUNBLGlCQUFpQixLQUNmLFVBQ0EsR0FBRyxZQUFZLEVBQUUsQ0FBQyxJQUFJLFlBQVksRUFBRSxDQUFDLElBQUksWUFBWSxFQUFFLENBQUM7QUFDaEUsWUFBTUEsWUFBVyxRQUFTLGVBQWUsS0FBSyxLQUFNO0FBQ3BELGFBQU87QUFBQSxRQUNMO0FBQUEsUUFDQSxjQUFjO0FBQUEsUUFDZCxhQUFhLGFBQWEsUUFBUTtBQUFBLFFBQ2xDLFlBQVksQ0FBQyxZQUFZO0FBQUEsUUFDekIsWUFBWSxDQUFDLGNBQWMsR0FBRyxJQUFJLEdBQUcsY0FBYyxHQUFHLElBQUksR0FBRyxjQUFjLEdBQUcsSUFBSSxDQUFDO0FBQUEsUUFDbkY7QUFBQSxRQUNBLFVBQUFBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxRQUFJLFNBQVM7QUFDWCxZQUFNQSxZQUFXLFFBQVMsS0FBSyxLQUFLLElBQUs7QUFDekMsYUFBTztBQUFBLFFBQ0w7QUFBQSxRQUNBLGNBQWM7QUFBQSxRQUNkLGFBQWEsVUFBVSxZQUFZLEVBQUUsQ0FBQyxTQUFTLFlBQVksR0FBRyxJQUFJLENBQUM7QUFBQSxRQUNuRSxZQUFZLENBQUMsSUFBSSxJQUFJLEVBQUU7QUFBQSxRQUN2QixZQUFZLENBQUMsY0FBYyxHQUFHLElBQUksQ0FBQztBQUFBLFFBQ25DLGFBQWEsR0FBRztBQUFBLFFBQ2hCLFVBQUFBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFHQSxRQUFJLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFDMUIsWUFBTSxXQUFXLE9BQU8sS0FBSyxLQUFLO0FBQ2xDLFlBQU0sU0FBUyxPQUFPLEtBQUssS0FBSztBQUNoQyxZQUFNLFlBQVksT0FBTyxPQUFPLENBQUMsTUFBTSxFQUFFLFNBQVMsUUFBUTtBQUMxRCxZQUFNLGFBQWEsT0FBTyxLQUFLLENBQUMsTUFBTSxFQUFFLFNBQVMsTUFBTTtBQUN2RCxZQUFNLGNBQWMsS0FBSyxJQUFJLGNBQWMsVUFBVSxDQUFDLEVBQUUsSUFBSSxHQUFHLGNBQWMsVUFBVSxDQUFDLEVBQUUsSUFBSSxDQUFDO0FBQy9GLFlBQU1BLFlBQVcsUUFBUyxXQUFXLEtBQUssS0FBTSxRQUFTLFNBQVMsS0FBSyxLQUFNO0FBQzdFLGFBQU87QUFBQSxRQUNMO0FBQUEsUUFDQSxjQUFjO0FBQUEsUUFDZCxhQUFhLFdBQVcsZUFBZSxRQUFRLENBQUM7QUFBQSxRQUNoRCxZQUFZLENBQUMsVUFBVSxNQUFNO0FBQUEsUUFDN0IsWUFBWSxDQUFDLGFBQWEsY0FBYyxXQUFXLElBQUksQ0FBQztBQUFBLFFBQ3hELGFBQWEsVUFBVSxDQUFDLEVBQUU7QUFBQSxRQUMxQixVQUFBQTtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBR0EsVUFBTSxXQUFXLFFBQVMsS0FBSyxLQUFLLElBQUssUUFBUyxLQUFLLEtBQUssS0FBTTtBQUNsRSxXQUFPO0FBQUEsTUFDTDtBQUFBLE1BQ0EsY0FBYztBQUFBLE1BQ2QsYUFBYSxHQUFHLGVBQWUsRUFBRSxDQUFDO0FBQUEsTUFDbEMsWUFBWSxDQUFDLElBQUksSUFBSSxFQUFFO0FBQUEsTUFDdkIsWUFBWSxDQUFDLGNBQWMsR0FBRyxJQUFJLEdBQUcsY0FBYyxHQUFHLElBQUksR0FBRyxjQUFjLEdBQUcsSUFBSSxDQUFDO0FBQUEsTUFDbkY7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFTTyxXQUFTLGFBQWEsR0FBbUIsR0FBbUM7QUFDakYsUUFBSSxFQUFFLGFBQWEsRUFBRSxVQUFVO0FBQzdCLGFBQU8sRUFBRSxRQUFRLEVBQUUsV0FBVyxFQUFFLFdBQVcsSUFBSSxJQUFJLGVBQWUsT0FBTyxhQUFhLEtBQUs7QUFBQSxJQUM3RjtBQUNBLFVBQU0sTUFBTSxLQUFLLElBQUksRUFBRSxXQUFXLFFBQVEsRUFBRSxXQUFXLE1BQU07QUFDN0QsYUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLEtBQUs7QUFDNUIsWUFBTSxLQUFLLEVBQUUsV0FBVyxDQUFDLEtBQUs7QUFDOUIsWUFBTSxLQUFLLEVBQUUsV0FBVyxDQUFDLEtBQUs7QUFDOUIsVUFBSSxPQUFPLElBQUk7QUFDYixlQUFPLEVBQUUsUUFBUSxLQUFLLEtBQUssSUFBSSxJQUFJLGVBQWUsT0FBTyxhQUFhLEtBQUs7QUFBQSxNQUM3RTtBQUFBLElBQ0Y7QUFFQSxVQUFNLE9BQU8sS0FBSyxJQUFJLEVBQUUsV0FBVyxRQUFRLEVBQUUsV0FBVyxNQUFNO0FBQzlELGFBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxLQUFLO0FBQzdCLFlBQU0sS0FBSyxFQUFFLFdBQVcsQ0FBQyxLQUFLO0FBQzlCLFlBQU0sS0FBSyxFQUFFLFdBQVcsQ0FBQyxLQUFLO0FBQzlCLFVBQUksT0FBTyxJQUFJO0FBQ2IsY0FBTSxTQUFTLEtBQUssS0FBSyxJQUFJO0FBQzdCLGNBQU0sVUFBVSxXQUFXLElBQUksRUFBRSxjQUFjLEVBQUU7QUFDakQsZUFBTyxFQUFFLFFBQVEsZUFBZSxNQUFNLGFBQWEsUUFBUTtBQUFBLE1BQzdEO0FBQUEsSUFDRjtBQUNBLFdBQU8sRUFBRSxRQUFRLEdBQUcsZUFBZSxPQUFPLGFBQWEsS0FBSztBQUFBLEVBQzlEOzs7QUNyUEEsTUFBTSxXQUFzRDtBQUFBLElBQzFELFlBQVk7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLGtCQUFrQjtBQUFBLE1BQ2xCLGVBQWU7QUFBQSxNQUNmLGdCQUFnQjtBQUFBLE1BQ2hCLGFBQWE7QUFBQSxNQUNiLGdCQUFnQjtBQUFBLElBQ2xCO0FBQUEsSUFDQSxNQUFNO0FBQUEsTUFDSixlQUFlO0FBQUEsTUFDZixrQkFBa0I7QUFBQSxNQUNsQixlQUFlO0FBQUEsTUFDZixnQkFBZ0I7QUFBQSxNQUNoQixhQUFhO0FBQUEsTUFDYixnQkFBZ0I7QUFBQSxJQUNsQjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sZUFBZTtBQUFBLE1BQ2Ysa0JBQWtCO0FBQUEsTUFDbEIsZUFBZTtBQUFBLE1BQ2YsZ0JBQWdCO0FBQUEsTUFDaEIsYUFBYTtBQUFBLE1BQ2IsZ0JBQWdCO0FBQUEsSUFDbEI7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLGVBQWU7QUFBQSxNQUNmLGtCQUFrQjtBQUFBLE1BQ2xCLGVBQWU7QUFBQSxNQUNmLGdCQUFnQjtBQUFBLE1BQ2hCLGFBQWE7QUFBQSxNQUNiLGdCQUFnQjtBQUFBLElBQ2xCO0FBQUEsRUFDRjtBQUVPLFdBQVMsZUFDZCxNQUNBLFNBUVk7QUFDWixVQUFNLFVBQVUsU0FBUyxLQUFLLGVBQWUsWUFBWTtBQUN6RCxVQUFNLE9BQU8sS0FBSyxPQUFPO0FBR3pCLFFBQUksWUFBWTtBQUNoQixRQUFJLENBQUMsS0FBSyxRQUFRO0FBQ2hCLFlBQU0sZ0JBQWdCLFFBQVEsZUFBZSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUs7QUFDbkUsVUFDRSxLQUFLLGNBQWMsUUFBUSxpQkFDM0IsZ0JBQWdCLFFBQ2YsUUFBUSx1QkFBdUIsS0FBSyxRQUFRLGdCQUFnQixLQUFLLE9BQU8sTUFDekU7QUFDQSxvQkFBWTtBQUFBLE1BQ2QsT0FBTztBQUVMLFlBQUksUUFBUSx1QkFBdUIsS0FBSyxRQUFRLGdCQUFnQixLQUFLLE9BQU8sTUFBTTtBQUNoRixpQkFBTyxFQUFFLFdBQVcsT0FBTyxRQUFRLE9BQU87QUFBQSxRQUM1QztBQUNBLFlBQ0UsUUFBUSxlQUFlLEtBQUssUUFBUSxZQUNwQyxLQUFLLFNBQVMsUUFBUSxnQkFDdEIsT0FBTyxRQUFRLGtCQUNmO0FBQ0EsaUJBQU8sRUFBRSxXQUFXLE9BQU8sUUFBUSxRQUFRO0FBQUEsUUFDN0M7QUFDQSxlQUFPLEVBQUUsV0FBVyxPQUFPLFFBQVEsT0FBTztBQUFBLE1BQzVDO0FBQUEsSUFDRjtBQUdBLFVBQU0sV0FBVyxhQUFhLEtBQUssS0FBSztBQUN4QyxVQUFNLElBQUksU0FBUztBQUNuQixVQUFNLGFBQWEsUUFBUSxlQUFlLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSztBQUdoRSxRQUFJLFFBQVEsdUJBQXVCLEdBQUc7QUFDcEMsWUFBTSxhQUNKLFFBQVEsZ0JBQWdCLElBQ3BCLFFBQVEsa0JBQWtCLElBQUksT0FBTyxPQUFPLFFBQzVDLElBQUksUUFBUSxRQUFRLGdCQUFnQixJQUNsQyxPQUNBO0FBQ1IsVUFBSSxRQUFRLE9BQU8sT0FBTyxPQUFPLFlBQVk7QUFDM0MsZUFBTyxFQUFFLFdBQVcsUUFBUSxPQUFPO0FBQUEsTUFDckM7QUFBQSxJQUNGO0FBR0EsUUFDRSxRQUFRLGVBQ1IsUUFBUSxnQkFBZ0IsS0FDeEIsS0FBSyxPQUNMLEtBQUssUUFDTCxPQUFPLE1BQ1A7QUFDQSxhQUFPLEVBQUUsV0FBVyxRQUFRLFdBQVc7QUFBQSxJQUN6QztBQUdBLFFBQUksS0FBSyxRQUFRLGdCQUFnQjtBQUMvQixZQUFNLFdBQ0osUUFBUSxlQUFlLEtBQUssUUFBUSxZQUFZLEtBQUssU0FBUyxRQUFRLGVBQWU7QUFDdkYsVUFBSSxZQUFZLE9BQU8sTUFBTTtBQUMzQixlQUFPLEVBQUUsV0FBVyxRQUFRLFFBQVE7QUFBQSxNQUN0QztBQUNBLGFBQU8sRUFBRSxXQUFXLFFBQVEsT0FBTztBQUFBLElBQ3JDO0FBR0EsUUFBSSxLQUFLLFFBQVEsZUFBZTtBQUM5QixVQUFJLGFBQWEsUUFBUSxJQUFJLE9BQVEsT0FBTyxNQUFNO0FBQ2hELGVBQU8sRUFBRSxXQUFXLFFBQVEsT0FBTztBQUFBLE1BQ3JDO0FBQ0EsWUFBTSxXQUNKLFFBQVEsZUFBZSxLQUFLLFFBQVEsWUFBWSxLQUFLLFNBQVMsUUFBUSxlQUFlO0FBQ3ZGLFVBQUksWUFBWSxPQUFPLFFBQVEsY0FBYyxLQUFLO0FBQ2hELGVBQU8sRUFBRSxXQUFXLFFBQVEsUUFBUTtBQUFBLE1BQ3RDO0FBQ0EsYUFBTyxFQUFFLFdBQVcsUUFBUSxPQUFPO0FBQUEsSUFDckM7QUFHQSxRQUFJLE9BQU8sUUFBUSxlQUFlLGFBQWEsT0FBUSxRQUFRLGdCQUFnQixHQUFHO0FBQ2hGLGFBQU8sRUFBRSxXQUFXLFFBQVEsT0FBTztBQUFBLElBQ3JDO0FBQ0EsV0FBTyxFQUFFLFdBQVcsUUFBUSxPQUFPO0FBQUEsRUFDckM7OztBQ3JKQSxNQUFNLGNBQWM7QUFFYixNQUFNLGdCQUFpQztBQUFBLElBQzVDLGVBQWU7QUFBQSxJQUNmLGNBQWM7QUFBQSxJQUNkLFVBQVU7QUFBQSxJQUNWLGFBQWE7QUFBQSxJQUNiLE9BQU87QUFBQSxFQUNUO0FBRUEsTUFBTSxjQUFjLG9CQUFJLElBQW9CO0FBRTVDLFdBQVMsa0JBQWtCLEtBQXNCO0FBQy9DLFFBQUk7QUFDRixZQUFNLE1BQU0sT0FBTyxhQUFhLFFBQVEsR0FBRztBQUMzQyxhQUFPLE1BQU0sS0FBSyxNQUFNLEdBQUcsSUFBSTtBQUFBLElBQ2pDLFFBQVE7QUFDTixZQUFNLE1BQU0sWUFBWSxJQUFJLEdBQUc7QUFDL0IsYUFBTyxNQUFNLEtBQUssTUFBTSxHQUFHLElBQUk7QUFBQSxJQUNqQztBQUFBLEVBQ0Y7QUFFQSxXQUFTLG1CQUFtQixLQUFhLE9BQXNCO0FBQzdELFVBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxRQUFJO0FBQ0YsYUFBTyxhQUFhLFFBQVEsS0FBSyxVQUFVO0FBQUEsSUFDN0MsUUFBUTtBQUNOLGtCQUFZLElBQUksS0FBSyxVQUFVO0FBQUEsSUFDakM7QUFBQSxFQUNGO0FBRUEsaUJBQXNCLFlBQXNDO0FBQzFELFFBQUksTUFBZTtBQUNuQixVQUFNLFVBQVUsT0FBTyxZQUFZO0FBQ25DLFFBQUk7QUFDRixVQUFJLFNBQVM7QUFDWCxjQUFNLE1BQU0sUUFBUSxLQUFLO0FBQUEsVUFDdkIsUUFBUSxJQUFJLGFBQWEsSUFBSTtBQUFBLFVBQzdCLElBQUksUUFBUSxDQUFDLFlBQVksV0FBVyxNQUFNLFFBQVEsSUFBSSxHQUFHLEdBQUcsQ0FBQztBQUFBLFFBQy9ELENBQUM7QUFBQSxNQUNILE9BQU87QUFDTCxjQUFNLGtCQUFrQixXQUFXO0FBQUEsTUFDckM7QUFBQSxJQUNGLFFBQVE7QUFDTixZQUFNO0FBQUEsSUFDUjtBQUVBLFFBQUksQ0FBQyxPQUFPLE9BQU8sUUFBUSxVQUFVO0FBQ25DLGFBQU8sRUFBRSxHQUFHLGNBQWM7QUFBQSxJQUM1QjtBQUVBLFVBQU0sTUFBTTtBQUNaLFdBQU87QUFBQSxNQUNMLGVBQWU7QUFBQSxNQUNmLGNBQ0UsT0FBTyxJQUFJLGlCQUFpQixZQUFZLE9BQU8sU0FBUyxJQUFJLFlBQVksSUFDcEUsS0FBSyxJQUFJLEdBQUcsSUFBSSxZQUFZLElBQzVCLGNBQWM7QUFBQSxNQUNwQixVQUNFLE9BQU8sSUFBSSxhQUFhLFlBQVksT0FBTyxTQUFTLElBQUksUUFBUSxJQUM1RCxLQUFLLElBQUksR0FBRyxJQUFJLFFBQVEsSUFDeEIsY0FBYztBQUFBLE1BQ3BCLGFBQ0UsT0FBTyxJQUFJLGdCQUFnQixZQUFZLE9BQU8sU0FBUyxJQUFJLFdBQVcsSUFDbEUsS0FBSyxJQUFJLEdBQUcsSUFBSSxXQUFXLElBQzNCLGNBQWM7QUFBQSxNQUNwQixPQUFPLE9BQU8sSUFBSSxVQUFVLFlBQVksSUFBSSxRQUFRLGNBQWM7QUFBQSxJQUNwRTtBQUFBLEVBQ0Y7QUFFTyxXQUFTLFVBQVUsT0FBOEI7QUFDdEQsVUFBTSxVQUFVLE9BQU8sWUFBWTtBQUNuQyxRQUFJLFNBQVM7QUFDWCxjQUFRLElBQUksYUFBYSxLQUFLLEVBQUUsTUFBTSxNQUFNO0FBQUEsTUFBQyxDQUFDO0FBQUEsSUFDaEQsT0FBTztBQUNMLHlCQUFtQixhQUFhLEtBQUs7QUFBQSxJQUN2QztBQUFBLEVBQ0Y7QUFFTyxXQUFTLGlCQUFpQixVQUE2QztBQUM1RSxVQUFNLFVBQVUsT0FBTyxZQUFZO0FBQ25DLFFBQUksU0FBUyxZQUFZO0FBQ3ZCLGFBQU8sUUFBUTtBQUFBLFFBQ2IsT0FBTztBQUFBLFVBQ0wsQ0FBQyxXQUFXLEdBQUcsU0FBUztBQUFBLFFBQzFCO0FBQUEsUUFDQSxFQUFFLFlBQVksS0FBTTtBQUFBLE1BQ3RCO0FBQUEsSUFDRjtBQUNBLFdBQU8sTUFBTTtBQUFBLElBQUM7QUFBQSxFQUNoQjs7O0FDbkVBLE1BQU0saUJBQWlCO0FBQ3ZCLE1BQU0sY0FBYztBQUNwQixNQUFNLGdCQUFnQjtBQUN0QixNQUFNLFlBQVk7QUFDbEIsTUFBTSwwQkFBMEI7QUFnQ3pCLE1BQU0saUJBQU4sTUFBcUI7QUFBQSxJQUNsQjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQSxRQUFvQjtBQUFBLElBQ3BCLFFBQXNCLENBQUM7QUFBQSxJQUN2QixNQUFNO0FBQUEsSUFDTixhQUFhO0FBQUEsSUFDYixXQUFXO0FBQUEsSUFDWCxlQUFlO0FBQUEsSUFDZixhQUFhO0FBQUEsSUFDYixhQUFhO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixzQkFBc0I7QUFBQSxJQUN0QixnQkFBZ0I7QUFBQSxJQUVoQixjQUE0QixDQUFDO0FBQUEsSUFDN0IsYUFBYTtBQUFBLElBQ2IsZUFBa0MsQ0FBQztBQUFBLElBQ25DLFdBQWtDO0FBQUEsSUFDbEMsd0JBQTJDO0FBQUEsSUFDM0Msd0JBQStDO0FBQUEsSUFDL0MsZ0JBQWlEO0FBQUEsSUFDakQsaUJBQWdDO0FBQUEsSUFDaEMsZ0JBQWdCO0FBQUEsSUFFaEIsVUFBVTtBQUFBLElBQ1YsaUJBQWlCO0FBQUEsSUFDakIsb0JBQXVDO0FBQUEsSUFDdkMsc0JBQXNCO0FBQUEsSUFDdEIsYUFBYTtBQUFBLElBQ2Isa0JBQWtCO0FBQUEsSUFDbEIsVUFBVTtBQUFBLElBQ1YsU0FBUztBQUFBLElBQ1QsZ0JBQWdCO0FBQUEsSUFDaEIsbUJBQW1CO0FBQUEsSUFDbkIsUUFBeUIsRUFBRSxHQUFHLGNBQWM7QUFBQSxJQUM1QyxnQkFBZ0I7QUFBQSxJQUV4QixZQUNFLFVBQ0EsT0FDQSxZQUNBO0FBQ0EsV0FBSyxXQUFXO0FBQ2hCLFdBQUssUUFBUTtBQUNiLFdBQUssYUFBYTtBQUNsQixXQUFLLGdCQUNILE9BQU8sV0FBVyxnQkFDakIsT0FBTyxhQUFhLG1CQUFtQixFQUFFLFdBQVcsa0JBQWtCO0FBQ3pFLFdBQUssVUFBVTtBQUNmLFdBQUssYUFBYTtBQUFBLElBQ3BCO0FBQUEsSUFFQSxNQUFjLGVBQThCO0FBQzFDLFdBQUssUUFBUSxNQUFNLFVBQVU7QUFDN0IsV0FBSyxNQUFNLEtBQUssS0FBSyxNQUFNLEtBQUs7QUFDaEMsdUJBQWlCLE1BQU0sS0FBSyxLQUFLO0FBQ2pDLFdBQUssT0FBTztBQUFBLElBQ2Q7QUFBQSxJQUVRLFdBQ04sT0FDQSxNQUNBLFNBQ0EsYUFDQSxhQUNZO0FBQ1osYUFBTztBQUFBLFFBQ0w7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxPQUFPO0FBQUEsUUFDUCxPQUFPLENBQUM7QUFBQSxRQUNSLFFBQVE7QUFBQSxRQUNSLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLFNBQVM7QUFBQSxRQUNULGlCQUFpQjtBQUFBLFFBQ2pCLFlBQVk7QUFBQSxRQUNaLGlCQUFpQjtBQUFBLFFBQ2pCLGVBQWU7QUFBQSxRQUNmLFlBQVk7QUFBQSxRQUNaLFVBQVUsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUFBLFFBQ2xCLGVBQWUsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUFBLFFBQ3ZCLGNBQWMsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUFBLFFBQ3RCLFVBQVU7QUFBQSxRQUNWLFVBQVU7QUFBQSxRQUNWLGNBQWM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLFlBQWtCO0FBRXhCLFdBQUssUUFBUTtBQUFBLFFBQ1gsS0FBSyxXQUFXLEdBQUcsT0FBTyxNQUFNLENBQUM7QUFBQSxRQUNqQyxLQUFLLFdBQVcsR0FBRyxVQUFVLE9BQU8sR0FBRyxZQUFZO0FBQUEsUUFDbkQsS0FBSyxXQUFXLEdBQUcsVUFBVSxPQUFPLEdBQUcsTUFBTTtBQUFBLFFBQzdDLEtBQUssV0FBVyxHQUFHLFVBQVUsT0FBTyxHQUFHLFFBQVE7QUFBQSxRQUMvQyxLQUFLLFdBQVcsR0FBRyxTQUFTLE9BQU8sR0FBRyxRQUFRO0FBQUEsTUFDaEQ7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFjLE1BQWtCLE9BQWUsVUFBd0I7QUFDN0UsV0FBSyxhQUFhO0FBQ2xCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssZ0JBQWdCO0FBQUEsSUFDdkI7QUFBQSxJQUVPLGdCQUFzQjtBQUMzQixXQUFLLE1BQU0sT0FBTztBQUNsQixXQUFLLE1BQU0sS0FBSyxjQUFjO0FBQzlCLFdBQUssVUFBVTtBQUNmLFdBQUssUUFBUTtBQUNiLFdBQUssYUFBYSxLQUFLLE1BQU0sU0FBUztBQUN0QyxXQUFLLGVBQWU7QUFBQSxJQUN0QjtBQUFBLElBRU8sY0FBb0I7QUFDekIsV0FBSyxNQUFNLE9BQU87QUFDbEIsV0FBSyxNQUFNLEtBQUssWUFBWTtBQUM1QixZQUFNLFFBQVEsS0FBSyxNQUFNLENBQUM7QUFDMUIsWUFBTSxRQUFRO0FBQ2QsWUFBTSxlQUFlO0FBQ3JCLFlBQU0sUUFBUTtBQUVkLFVBQUksS0FBSyxNQUFNLE1BQU0sQ0FBQyxFQUFFLE1BQU0sQ0FBQyxNQUFNLEVBQUUsUUFBUSxXQUFXLEdBQUc7QUFDM0QsYUFBSyxNQUFNLE1BQU0sQ0FBQyxFQUFFLFFBQVEsQ0FBQyxNQUFNO0FBQ2pDLFlBQUUsUUFBUTtBQUNWLFlBQUUsZUFBZTtBQUNqQixZQUFFLFFBQVE7QUFBQSxRQUNaLENBQUM7QUFBQSxNQUNIO0FBQ0EsV0FBSyxlQUFlO0FBQUEsSUFDdEI7QUFBQSxJQUVPLGlCQUF1QjtBQUM1QixXQUFLLE1BQU0sT0FBTztBQUNsQixZQUFNLFFBQVEsS0FBSyxNQUFNLENBQUM7QUFDMUIsWUFBTSxrQkFBa0IsS0FBSyxNQUFNLE1BQU0sQ0FBQyxFQUFFLE9BQU8sQ0FBQyxNQUFNLEVBQUUsU0FBUyxXQUFXO0FBRWhGLFVBQUksTUFBTSxRQUFRLGVBQWUsZ0JBQWdCLFdBQVcsR0FBRztBQUM3RCxhQUFLLFFBQVE7QUFDYixhQUFLLE9BQU87QUFDWjtBQUFBLE1BQ0Y7QUFFQSxXQUFLLFNBQVM7QUFDZCxXQUFLLE1BQU07QUFDWCxXQUFLLGFBQWE7QUFDbEIsV0FBSyxXQUFXO0FBQ2hCLFdBQUssZUFBZTtBQUNwQixXQUFLLHNCQUFzQjtBQUMzQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLFdBQVc7QUFDaEIsV0FBSyx3QkFBd0I7QUFDN0IsV0FBSyx3QkFBd0I7QUFDN0IsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxjQUFjLENBQUM7QUFDcEIsV0FBSyxlQUFlLENBQUM7QUFFckIsWUFBTSxZQUFZLEtBQUssTUFBTTtBQUc3QixlQUFTLE9BQU8sR0FBRyxRQUFRLFdBQVcsUUFBUTtBQUM1QyxjQUFNLGFBQWEsS0FBSyxhQUFhLFFBQVE7QUFDN0MsWUFBSSxLQUFLLE1BQU0sU0FBUyxFQUFFLFNBQVMsYUFBYTtBQUM5QyxlQUFLLGFBQWE7QUFDbEI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUVBLFlBQU0sT0FBTyxZQUFZLFdBQVcsQ0FBQztBQUNyQyxVQUFJLFVBQVU7QUFDZCxVQUFJLGdCQUFnQjtBQUVwQixpQkFBVyxRQUFRLEtBQUssT0FBTztBQUM3QixhQUFLLFFBQVEsQ0FBQztBQUNkLGFBQUssU0FBUztBQUNkLGFBQUssV0FBVztBQUNoQixhQUFLLFVBQVU7QUFDZixhQUFLLGtCQUFrQjtBQUN2QixhQUFLLGFBQWE7QUFDbEIsYUFBSyxrQkFBa0I7QUFDdkIsYUFBSyxnQkFBZ0I7QUFDckIsYUFBSyxhQUFhO0FBQ2xCLGFBQUssV0FBVyxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQ3hCLGFBQUssZ0JBQWdCLENBQUMsR0FBRyxHQUFHLENBQUM7QUFDN0IsYUFBSyxlQUFlLENBQUMsR0FBRyxHQUFHLENBQUM7QUFDNUIsYUFBSyxXQUFXO0FBQ2hCLGFBQUssZUFBZSxLQUFLO0FBRXpCLFlBQUksS0FBSyxRQUFRLGFBQWE7QUFDNUIsZUFBSyxRQUFRO0FBQ2IsZUFBSyxXQUFXO0FBQ2hCLGVBQUssV0FBVztBQUFBLFFBQ2xCLE9BQU87QUFDTCxlQUFLLFFBQVE7QUFDYixlQUFLLFdBQVc7QUFFaEIsZUFBSyxTQUFTO0FBQ2QsZUFBSyxtQkFBbUI7QUFDeEIsZUFBSyxPQUFPO0FBQ1osZUFBSyxjQUFjLE1BQU0sUUFBUSxXQUFXLElBQUksSUFBSTtBQUNwRCxlQUFLLGdCQUFnQixLQUFLLE9BQU8sVUFBVSxhQUFhLGdCQUFnQixJQUFJO0FBQzVFLDJCQUFpQjtBQUdqQixlQUFLLFFBQVEsQ0FBQyxLQUFLLFNBQVMsR0FBRyxLQUFLLFNBQVMsR0FBRyxLQUFLLFNBQVMsQ0FBQztBQUFBLFFBQ2pFO0FBQUEsTUFDRjtBQUVBLFdBQUssTUFBTSxLQUFLLFlBQVk7QUFDNUIsV0FBSyxNQUFNLEtBQUssY0FBYztBQUc5QixZQUFNLGlCQUFpQjtBQUN2QixZQUFNLGNBQWM7QUFDcEIsWUFBTSxxQkFBcUI7QUFDM0IsVUFBSSxRQUFRO0FBQ1osZUFBUyxVQUFVLEdBQUcsVUFBVSxHQUFHLFdBQVc7QUFDNUMsaUJBQVMsT0FBTyxHQUFHLFFBQVEsV0FBVyxRQUFRO0FBQzVDLGdCQUFNLFFBQVEsS0FBSyxhQUFhLFFBQVE7QUFDeEMsZ0JBQU0sT0FBTyxLQUFLLE1BQU0sSUFBSTtBQUM1QixjQUFJLENBQUMsS0FBSyxPQUFPO0FBQ2YsaUJBQUssYUFBYSxLQUFLO0FBQUEsY0FDckIsV0FBVztBQUFBLGNBQ1gsV0FBVztBQUFBLGNBQ1gsVUFBVTtBQUFBLGNBQ1YsT0FBTyxpQkFBaUIsUUFBUTtBQUFBLGNBQ2hDLFVBQVU7QUFBQSxjQUNWLFdBQVcsS0FBTSxRQUFRLElBQUs7QUFBQSxjQUM5QixVQUFVLFNBQVMsUUFBUSxNQUFNLElBQUksUUFBUTtBQUFBLFlBQy9DLENBQUM7QUFDRCxxQkFBUztBQUFBLFVBQ1g7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUVBLFdBQUssUUFBUTtBQUNiLFdBQUssYUFDSCxpQkFBaUIsS0FBSyxJQUFJLEdBQUcsUUFBUSxDQUFDLElBQUksY0FBYyxxQkFBcUI7QUFDL0UsV0FBSyxhQUFhLEtBQUssbUJBQW1CLEtBQUssVUFBVTtBQUN6RCxXQUFLLG1CQUFtQixRQUFRLFdBQVc7QUFDM0MsV0FBSyxnQkFBZ0IsU0FBUyxLQUFLLEtBQUs7QUFDeEMsV0FBSyxPQUFPO0FBQUEsSUFDZDtBQUFBLElBRU8sYUFBc0I7QUFDM0IsWUFBTSxRQUFRLEtBQUssTUFBTSxXQUFXO0FBQ3BDLFdBQUssTUFBTSxRQUFRO0FBQ25CLGdCQUFVLEtBQUssS0FBSztBQUNwQixXQUFLLE9BQU87QUFDWixhQUFPO0FBQUEsSUFDVDtBQUFBLElBRU8saUJBQXVCO0FBQzVCLFdBQUssTUFBTSxPQUFPO0FBQ2xCLFlBQU0sUUFBUSxLQUFLLE1BQU0sQ0FBQztBQUMxQixVQUFJLEtBQUssVUFBVSxhQUFhLE1BQU0sVUFBVSxNQUFNLFlBQVksTUFBTSxNQUFPO0FBQy9FLFlBQU0sU0FBUztBQUNmLFlBQU0sZ0JBQWdCLENBQUMsR0FBRyxNQUFNLElBQUk7QUFDcEMsV0FBSyxjQUFjLE9BQU8sVUFBVSxHQUFHO0FBQ3ZDLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssTUFBTSxLQUFLLFdBQVc7QUFDM0IsV0FBSyxPQUFPO0FBQUEsSUFDZDtBQUFBLElBRU8sU0FBUyxRQUFRLE9BQWE7QUFDbkMsV0FBSyxNQUFNLE9BQU87QUFDbEIsVUFBSSxLQUFLLFVBQVUsYUFBYSxLQUFLLGVBQWUsS0FBSyxLQUFLLHNCQUFzQixFQUFHO0FBQ3ZGLFdBQUssaUJBQWlCLEdBQUcsS0FBSztBQUFBLElBQ2hDO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixXQUFLLE1BQU0sT0FBTztBQUNsQixVQUFJLEtBQUssVUFBVSxhQUFhLEtBQUssZUFBZSxLQUFLLEtBQUssc0JBQXNCLEVBQUc7QUFDdkYsV0FBSyxrQkFBa0IsQ0FBQztBQUFBLElBQzFCO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixXQUFLLE1BQU0sT0FBTztBQUNsQixVQUFJLEtBQUssVUFBVSxhQUFhLEtBQUssZUFBZSxLQUFLLEtBQUssc0JBQXNCLEVBQUc7QUFDdkYsVUFBSSxLQUFLLGVBQWUsRUFBRSxXQUFXLEVBQUc7QUFDeEMsV0FBSyxrQkFBa0IsQ0FBQztBQUFBLElBQzFCO0FBQUEsSUFFTyxnQkFBc0I7QUFDM0IsV0FBSyxNQUFNLE9BQU87QUFDbEIsVUFBSSxLQUFLLFVBQVUsYUFBYSxLQUFLLGVBQWUsS0FBSyxLQUFLLHNCQUFzQixFQUFHO0FBQ3ZGLFVBQUksQ0FBQyxLQUFLLHVCQUF1QixDQUFDLEVBQUc7QUFDckMsV0FBSyxzQkFBc0IsQ0FBQztBQUFBLElBQzlCO0FBQUEsSUFFUSxZQUFZLE1BQTBCO0FBQzVDLFlBQU0sTUFBTSxLQUFLLFNBQVMsS0FBSyxlQUFlLEtBQUssSUFBSSxhQUFhLEtBQUssTUFBTSxLQUFLLGVBQWUsQ0FBQyxDQUFDO0FBQ3JHLGFBQU8sS0FBSyxJQUFJLEtBQUssT0FBTyxHQUFHO0FBQUEsSUFDakM7QUFBQSxJQUVRLGFBQWEsTUFBMEI7QUFDN0MsWUFBTSxZQUFZLEtBQUssSUFBSSxXQUFXLEtBQUssZUFBZSxDQUFDO0FBQzNELFlBQU0sTUFBTSxLQUFLLFNBQVMsWUFBWSxLQUFLLElBQUksYUFBYSxLQUFLLE1BQU0sWUFBWSxDQUFDLENBQUM7QUFDckYsYUFBTyxLQUFLLElBQUksS0FBSyxPQUFPLEdBQUc7QUFBQSxJQUNqQztBQUFBLElBRVEsYUFBYSxNQUEyQjtBQUM5QyxVQUFJLEtBQUssZ0JBQWdCLFVBQVcsUUFBTztBQUMzQyxZQUFNLFlBQVksS0FBSyxJQUFJLFdBQVcsS0FBSyxlQUFlLENBQUM7QUFDM0QsWUFBTSxXQUFXLEtBQUssU0FBUyxZQUFZLEtBQUssTUFBTSxZQUFZLENBQUM7QUFDbkUsYUFBTyxLQUFLLFNBQVM7QUFBQSxJQUN2QjtBQUFBLElBRVEsc0JBQXNCLFdBQTJCO0FBQ3ZELFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsZUFBUyxPQUFPLEdBQUcsT0FBTyxHQUFHLFFBQVE7QUFDbkMsY0FBTSxRQUFRLFlBQVksT0FBTyxLQUFLO0FBQ3RDLGNBQU0sSUFBSSxLQUFLLE1BQU0sSUFBSTtBQUN6QixZQUFJLENBQUMsRUFBRSxZQUFZLENBQUMsRUFBRSxNQUFPLFFBQU87QUFBQSxNQUN0QztBQUNBLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFUSx1QkFBdUIsV0FBNEI7QUFDekQsWUFBTSxTQUFTLEtBQUssZUFBZTtBQUNuQyxVQUFJLE9BQU8sU0FBUyxFQUFHLFFBQU87QUFDOUIsWUFBTSxPQUFPLEtBQUssTUFBTSxTQUFTO0FBQ2pDLFVBQUksQ0FBQyxLQUFLLFVBQVUsS0FBSyxZQUFZLEtBQUssTUFBTyxRQUFPO0FBQ3hELFlBQU0sVUFBVSxLQUFLLHNCQUFzQixTQUFTO0FBQ3BELFVBQUksVUFBVSxLQUFLLFlBQVksVUFBVyxRQUFPO0FBQ2pELGFBQU8sS0FBSyxNQUFNLE9BQU8sRUFBRTtBQUFBLElBQzdCO0FBQUEsSUFFUSxpQkFBaUIsV0FBbUIsT0FBc0I7QUFDaEUsWUFBTSxPQUFPLEtBQUssTUFBTSxTQUFTO0FBQ2pDLFlBQU0sZ0JBQWdCLFNBQVMsS0FBSyxhQUFhLElBQUk7QUFFckQsVUFBSSxlQUFlO0FBQ2pCLGFBQUssZUFBZSxLQUFLLElBQUksV0FBVyxLQUFLLGVBQWUsQ0FBQztBQUFBLE1BQy9EO0FBRUEsWUFBTSxPQUFPLEtBQUssWUFBWSxJQUFJO0FBQ2xDLFdBQUssU0FBUztBQUNkLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssT0FBTztBQUNaLFVBQUksQ0FBQyxLQUFLLE9BQVEsTUFBSyxjQUFjO0FBQ3JDLFVBQUksS0FBSyxVQUFVLEVBQUcsTUFBSyxVQUFVO0FBRXJDLFlBQU0sU0FBUyxnQkFBZ0IsVUFBVSxLQUFLLFNBQVMsUUFBUTtBQUMvRCxXQUFLLGNBQWMsTUFBTSxLQUFLLFVBQVUsVUFBVSxJQUFJLEtBQUssR0FBRyxNQUFNLElBQUksSUFBSSxJQUFJLElBQUk7QUFDcEYsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyx1QkFBdUI7QUFFNUIsVUFBSSxLQUFLLFNBQVM7QUFDaEIsYUFBSyxtQkFBbUIsR0FBRyxLQUFLLElBQUksaUJBQWlCLElBQUk7QUFBQSxNQUMzRCxXQUFXLGVBQWU7QUFDeEIsYUFBSyxtQkFBbUIsR0FBRyxLQUFLLElBQUksY0FBYyxJQUFJO0FBQUEsTUFDeEQsT0FBTztBQUNMLGFBQUssbUJBQW1CLEtBQUssU0FDekIsR0FBRyxLQUFLLElBQUksUUFBUSxJQUFJLEtBQ3hCLEdBQUcsS0FBSyxJQUFJLFFBQVEsSUFBSTtBQUFBLE1BQzlCO0FBRUEsV0FBSyxnQkFBZ0IsV0FBVyxVQUFVLElBQUk7QUFDOUMsV0FBSyxNQUFNLEtBQUssZ0JBQWdCLGVBQWUsWUFBWTtBQUczRCxZQUFNLFNBQVMsS0FBSyxlQUFlO0FBQ25DLFlBQU0sV0FBVyxPQUFPLE9BQU8sQ0FBQyxNQUFNLENBQUMsRUFBRSxPQUFPO0FBQ2hELFVBQUksS0FBSyxPQUFPLDJCQUEyQixTQUFTLFVBQVUsR0FBRztBQUMvRCxhQUFLLGdCQUFnQjtBQUNyQjtBQUFBLE1BQ0Y7QUFFQSxXQUFLLGlCQUFpQixLQUFLLFVBQVUsT0FBTyxJQUFJO0FBQUEsSUFDbEQ7QUFBQSxJQUVRLGtCQUFrQixXQUF5QjtBQUNqRCxZQUFNLE9BQU8sS0FBSyxNQUFNLFNBQVM7QUFDakMsV0FBSyxXQUFXO0FBQ2hCLFdBQUssY0FBYyxNQUFNLFFBQVEsR0FBRztBQUNwQyxXQUFLLG1CQUFtQixHQUFHLEtBQUssSUFBSTtBQUNwQyxXQUFLLE1BQU0sS0FBSyxNQUFNO0FBRXRCLFlBQU0sU0FBUyxLQUFLLGVBQWU7QUFDbkMsVUFBSSxPQUFPLFdBQVcsR0FBRztBQUN2QixhQUFLLFlBQVksT0FBTyxDQUFDLENBQUM7QUFDMUI7QUFBQSxNQUNGO0FBQ0EsV0FBSyxpQkFBaUIsS0FBSyxVQUFVLE1BQU0sSUFBSTtBQUFBLElBQ2pEO0FBQUEsSUFFUSxrQkFBa0IsV0FBeUI7QUFDakQsWUFBTSxPQUFPLEtBQUssTUFBTSxTQUFTO0FBQ2pDLFlBQU0sT0FBTyxLQUFLLFlBQVksSUFBSTtBQUNsQyxXQUFLLFNBQVM7QUFDZCxXQUFLLG1CQUFtQjtBQUN4QixXQUFLLE9BQU87QUFDWixVQUFJLEtBQUssVUFBVSxFQUFHLE1BQUssVUFBVTtBQUNyQyxXQUFLLGNBQWMsTUFBTSxRQUFRLElBQUksSUFBSSxHQUFHO0FBQzVDLFdBQUssbUJBQW1CLEdBQUcsS0FBSyxJQUFJLGlCQUFpQixJQUFJO0FBRXpELFdBQUssZ0JBQWdCLFdBQVcsVUFBVSxJQUFJO0FBQzlDLFdBQUssTUFBTSxLQUFLLFlBQVk7QUFDNUIsV0FBSyxnQkFBZ0I7QUFBQSxJQUN2QjtBQUFBLElBRVEsc0JBQXNCLFdBQXlCO0FBQ3JELFlBQU0sYUFBYSxLQUFLLE1BQU0sU0FBUztBQUN2QyxZQUFNLFlBQVksS0FBSyxzQkFBc0IsU0FBUztBQUN0RCxVQUFJLFlBQVksRUFBRztBQUNuQixZQUFNLFNBQVMsS0FBSyxNQUFNLFNBQVM7QUFFbkMsWUFBTSxPQUFPLEtBQUssWUFBWSxVQUFVO0FBQ3hDLGlCQUFXLFNBQVM7QUFDcEIsaUJBQVcsbUJBQW1CO0FBQzlCLFdBQUssT0FBTztBQUNaLFVBQUksV0FBVyxVQUFVLEVBQUcsWUFBVyxVQUFVO0FBQ2pELFdBQUssZ0JBQWdCLFdBQVcsVUFBVSxJQUFJO0FBQzlDLFdBQUssTUFBTSxLQUFLLFlBQVk7QUFFNUIsWUFBTSxRQUFRLGFBQWEsV0FBVyxLQUFLO0FBQzNDLFlBQU0sUUFBUSxhQUFhLE9BQU8sS0FBSztBQUN2QyxZQUFNLE1BQU0sYUFBYSxPQUFPLEtBQUs7QUFHckMsWUFBTSxRQUFRLElBQUksVUFBVSxJQUFJLFNBQVM7QUFDekMsWUFBTSxTQUFTLElBQUksVUFBVSxJQUFJLGFBQWE7QUFDOUMsWUFBTSxXQUFXO0FBQ2pCLFdBQUssY0FBYyxPQUFPLGFBQWEsR0FBRztBQUMxQyxXQUFLLGNBQWMsUUFBUSxZQUFZLEdBQUc7QUFFMUMsWUFBTSxVQUFVLElBQUksaUJBQWlCLElBQUksY0FDckMsS0FBSyxZQUFZLElBQUksV0FBVyxDQUFDLGdCQUNqQztBQUNKLFdBQUssaUJBQWlCLGNBQWMsT0FBTyxJQUFJLFlBQVksTUFBTSxJQUFJLEdBQUcsT0FBTztBQUMvRSxXQUFLLGdCQUFnQjtBQUNyQixXQUFLLG1CQUFtQixLQUFLO0FBQzdCLFdBQUssTUFBTSxLQUFLLE1BQU07QUFFdEIsWUFBTSxTQUFTLEtBQUssZUFBZTtBQUNuQyxVQUFJLE9BQU8sV0FBVyxHQUFHO0FBQ3ZCLGFBQUssWUFBWSxPQUFPLENBQUMsQ0FBQztBQUMxQjtBQUFBLE1BQ0Y7QUFFQSxXQUFLLFFBQVE7QUFDYixXQUFLLGFBQWE7QUFDbEIsV0FBSyxnQkFBZ0IsS0FBSztBQUMxQixXQUFLLE9BQU87QUFBQSxJQUNkO0FBQUEsSUFFUSxZQUFZLFFBQTBCO0FBQzVDLFlBQU0sU0FBUyxLQUFLO0FBQ3BCLFdBQUssd0JBQXdCO0FBQzdCLFdBQUssd0JBQXdCO0FBQUEsUUFDM0IsYUFBYSxPQUFPO0FBQUEsUUFDcEIsWUFBWSxPQUFPO0FBQUEsUUFDbkIsUUFBUTtBQUFBLFFBQ1IsYUFBYTtBQUFBLFFBQ2IsV0FBVztBQUFBLFFBQ1gscUJBQXFCO0FBQUEsUUFDckIsZ0JBQWdCO0FBQUEsUUFDaEIsYUFBYSxHQUFHLE9BQU8sSUFBSSxRQUFRLE9BQU8sZUFBZSxDQUFDO0FBQUEsTUFDNUQ7QUFHQSxXQUFLLFFBQVE7QUFDYixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxPQUFPO0FBQUEsSUFDZDtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFlBQU0sU0FBUyxLQUFLLGVBQWU7QUFDbkMsVUFBSSxPQUFPLFdBQVcsRUFBRztBQUd6QixVQUFJLFdBQVcsT0FBTyxDQUFDO0FBQ3ZCLFVBQUksV0FBMkIsYUFBYSxTQUFTLEtBQUs7QUFDMUQsVUFBSSxzQkFBc0I7QUFDMUIsVUFBSSxpQkFBOEI7QUFFbEMsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLFFBQVEsS0FBSztBQUN0QyxjQUFNLFlBQVksT0FBTyxDQUFDO0FBQzFCLGNBQU0sV0FBVyxhQUFhLFVBQVUsS0FBSztBQUM3QyxjQUFNLE1BQU0sYUFBYSxVQUFVLFFBQVE7QUFDM0MsWUFBSSxJQUFJLFdBQVcsR0FBRztBQUNwQixxQkFBVztBQUNYLHFCQUFXO0FBQ1gsZ0NBQXNCLElBQUk7QUFDMUIsMkJBQWlCLElBQUk7QUFBQSxRQUN2QixXQUFXLElBQUksV0FBVyxNQUFNLElBQUksZUFBZTtBQUNqRCxnQ0FBc0I7QUFDdEIsMkJBQWlCLElBQUk7QUFBQSxRQUN2QjtBQUFBLE1BQ0Y7QUFFQSxZQUFNLFNBQVMsS0FBSztBQUNwQixZQUFNLFlBQ0osdUJBQXVCLGlCQUNuQiw2QkFBd0IsWUFBWSxjQUFjLENBQUMsSUFBSSxXQUFXLGNBQWMsQ0FBQyxNQUNqRjtBQUVOLFdBQUssd0JBQXdCO0FBQzdCLFdBQUssd0JBQXdCO0FBQUEsUUFDM0IsYUFBYSxTQUFTO0FBQUEsUUFDdEIsWUFBWSxTQUFTO0FBQUEsUUFDckIsUUFBUTtBQUFBLFFBQ1IsYUFBYTtBQUFBLFFBQ2IsV0FBVztBQUFBLFFBQ1g7QUFBQSxRQUNBO0FBQUEsUUFDQSxhQUFhLEdBQUcsU0FBUyxJQUFJLFFBQVEsT0FBTyxlQUFlLENBQUMsZUFBZSxTQUFTLFdBQVcsR0FBRyxTQUFTO0FBQUEsTUFDN0c7QUFHQSxVQUFJLGNBQWM7QUFDbEIsVUFBSSxhQUFhO0FBQ2pCLGlCQUFXLEtBQUssUUFBUTtBQUN0QixVQUFFLFNBQVM7QUFDWCxjQUFNLFlBQVksRUFBRSxTQUFTLENBQUMsSUFBSSxRQUFRLEVBQUUsU0FBUyxDQUFDLElBQUksUUFBUSxFQUFFLFNBQVMsQ0FBQyxJQUFJO0FBQ2xGLFlBQUksV0FBVztBQUNiLFlBQUUsZ0JBQWdCLENBQUMsYUFBYSxjQUFjLE1BQU0sY0FBYyxJQUFJO0FBQ3RFLHVCQUFhLGNBQWMsT0FBTztBQUNsQyx5QkFBZTtBQUFBLFFBQ2pCO0FBQUEsTUFDRjtBQUVBLFdBQUssUUFBUTtBQUNiLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssYUFBYSxhQUFhO0FBQy9CLFdBQUssc0JBQXNCO0FBQzNCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssT0FBTztBQUFBLElBQ2Q7QUFBQSxJQUVRLHlCQUErQjtBQUNyQyxZQUFNLFNBQVMsS0FBSztBQUNwQixZQUFNLFNBQVMsS0FBSztBQUNwQixVQUFJLENBQUMsVUFBVSxDQUFDLFFBQVE7QUFDdEIsYUFBSyxRQUFRO0FBQ2IsYUFBSyxnQkFBZ0I7QUFDckIsYUFBSyxPQUFPO0FBQ1o7QUFBQSxNQUNGO0FBRUEsWUFBTSxTQUFTLE9BQU87QUFDdEIsYUFBTyxTQUFTO0FBQ2hCLFdBQUssY0FBYyxRQUFRLE9BQU8sTUFBTSxJQUFJLEdBQUc7QUFDL0MsV0FBSyxXQUFXO0FBQ2hCLFdBQUssZ0JBQWdCLE9BQU8sT0FBTyxZQUFZLE1BQU07QUFDckQsV0FBSyxTQUFTLGlCQUFpQixPQUFPLEtBQUs7QUFFM0MsV0FBSyxXQUFXO0FBQ2hCLFdBQUssd0JBQXdCO0FBQzdCLFdBQUssd0JBQXdCO0FBQzdCLFdBQUssZ0JBQWdCO0FBRXJCLFdBQUssaUJBQWlCLE9BQU8sVUFBVSxDQUFDO0FBQ3hDLFdBQUssTUFBTSxLQUFLLE9BQU8sVUFBVSxJQUFJLGNBQWMsV0FBVztBQUM5RCxXQUFLLFFBQVE7QUFDYixXQUFLLG1CQUFtQixPQUFPO0FBQy9CLFdBQUssZ0JBQWdCLE9BQU87QUFDNUIsV0FBSyxPQUFPO0FBQUEsSUFDZDtBQUFBLElBRVEsaUJBQWlCLFdBQTBCO0FBQ2pELFdBQUssTUFBTSxlQUFlO0FBQzFCLFVBQUksVUFBVyxNQUFLLE1BQU0sWUFBWTtBQUN0QyxVQUFJLEtBQUssTUFBTSxDQUFDLEVBQUUsUUFBUSxLQUFLLE1BQU0sY0FBYztBQUNqRCxhQUFLLE1BQU0sZUFBZSxLQUFLLE1BQU0sQ0FBQyxFQUFFO0FBQUEsTUFDMUM7QUFDQSxnQkFBVSxLQUFLLEtBQUs7QUFBQSxJQUN0QjtBQUFBLElBRVEsaUJBQWlCLGNBQTRCO0FBQ25ELFdBQUssc0JBQXNCO0FBQzNCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssT0FBTztBQUFBLElBQ2Q7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFlBQU0sT0FBTyxLQUFLLG1CQUFtQixLQUFLLFVBQVU7QUFDcEQsVUFBSSxPQUFPLEdBQUc7QUFDWixhQUFLLGdCQUFnQjtBQUNyQjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGFBQWE7QUFDbEIsV0FBSyxvQkFBb0I7QUFDekIsWUFBTSxPQUFPLEtBQUssTUFBTSxJQUFJO0FBQzVCLFVBQUksS0FBSyxTQUFTO0FBQ2hCLGFBQUssZ0JBQWdCO0FBQ3JCLGFBQUssTUFBTSxLQUFLLFlBQVk7QUFBQSxNQUM5QixPQUFPO0FBQ0wsYUFBSyxnQkFBZ0IsR0FBRyxLQUFLLElBQUk7QUFDakMsYUFBSyxpQkFBaUIsT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUM3QyxhQUFLLFVBQVUsS0FBSztBQUFBLE1BQ3RCO0FBQ0EsV0FBSyxPQUFPO0FBQUEsSUFDZDtBQUFBLElBRVEsbUJBQW1CLFdBQTJCO0FBQ3BELFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsZUFBUyxPQUFPLEdBQUcsUUFBUSxHQUFHLFFBQVE7QUFDcEMsY0FBTSxPQUFPLFlBQVksUUFBUTtBQUNqQyxjQUFNLElBQUksS0FBSyxNQUFNLEdBQUc7QUFDeEIsWUFBSSxDQUFDLEVBQUUsWUFBWSxDQUFDLEVBQUUsU0FBUyxDQUFDLEVBQUUsU0FBUztBQUN6QyxpQkFBTztBQUFBLFFBQ1Q7QUFBQSxNQUNGO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLGlCQUErQjtBQUNyQyxhQUFPLEtBQUssTUFBTSxPQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsWUFBWSxDQUFDLEVBQUUsS0FBSztBQUFBLElBQ3pEO0FBQUEsSUFFUSxnQkFDTixXQUNBLFdBQ0EsUUFDQSxZQUFZLEdBQ047QUFDTixZQUFNLFVBQVUsS0FBSyxTQUFTLGtCQUFrQixTQUFTO0FBQ3pELFlBQU0sU0FBUyxLQUFLLFNBQVMsZUFBZTtBQUM1QyxZQUFNLE9BQU8sY0FBYyxXQUFXLFVBQVU7QUFDaEQsWUFBTSxLQUFLLGNBQWMsV0FBVyxTQUFTO0FBRTdDLFlBQU0sZUFBZSxVQUFVLE1BQU0sSUFBSSxVQUFVLE1BQU0sSUFBSSxVQUFVLEtBQUssSUFBSTtBQUNoRixZQUFNLFFBQVEsY0FBYyxhQUFhLEtBQUssVUFBVSxLQUFLLElBQUksVUFBVSxLQUFLLElBQUk7QUFDcEYsWUFBTSxVQUFVLGNBQWMsYUFBYSxRQUFRO0FBQ25ELFlBQU0sVUFBVSxjQUFjLGFBQWEsT0FBTztBQUVsRCxlQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFNLGFBQWEsUUFBUSxJQUFJLEtBQUssUUFBUSxLQUFLLE1BQU07QUFDdkQsY0FBTSxhQUNKLGNBQWMsYUFDVixLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxlQUFnQixJQUFJLENBQUUsQ0FBQyxJQUMvQztBQUNOLGFBQUssWUFBWSxLQUFLO0FBQUEsVUFDcEIsSUFBSSxLQUFLO0FBQUEsVUFDVCxPQUFPLEtBQUssS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDeEMsT0FBTyxLQUFLLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQ3hDLEtBQUssR0FBRyxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUNwQyxLQUFLLEdBQUcsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDcEMsVUFBVTtBQUFBLFVBQ1YsVUFBVSxVQUFVLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDcEM7QUFBQSxVQUNBLE9BQU8sWUFBWSxJQUFJO0FBQUEsVUFDdkIsWUFBWSxjQUFjLGFBQWEsS0FBSyxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDbEUsYUFBYSxjQUFjLGNBQWMsYUFBYSxLQUFLO0FBQUEsVUFDM0QsT0FBTyxjQUFjO0FBQUEsUUFDdkIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFTyxVQUFVLEdBQWtCO0FBQ2pDLFdBQUssU0FBUztBQUFBLElBQ2hCO0FBQUEsSUFFTyxLQUFLLElBQWtCO0FBQzVCLFVBQUksS0FBSyxPQUFRO0FBQ2pCLFlBQU0sWUFBWSxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksR0FBRyxFQUFFLENBQUM7QUFDL0MsV0FBSyxXQUFXO0FBR2hCLFdBQUssU0FBUyxnQkFBZ0IsU0FBUztBQUd2QyxZQUFNLFVBQVUsS0FBSyxNQUFNLEtBQUs7QUFDaEMsVUFBSSxLQUFLLElBQUksT0FBTyxJQUFJLEtBQUs7QUFDM0IsYUFBSyxhQUFhLEtBQUs7QUFBQSxNQUN6QixPQUFPO0FBQ0wsYUFBSyxjQUFjLFVBQVUsS0FBSyxJQUFJLEdBQUcsWUFBWSxHQUFHO0FBQUEsTUFDMUQ7QUFDQSxVQUFJLEtBQUssV0FBVyxHQUFHO0FBQ3JCLGFBQUssV0FBVyxLQUFLLElBQUksR0FBRyxLQUFLLFdBQVcsWUFBWSxHQUFHO0FBQUEsTUFDN0Q7QUFHQSxZQUFNLFFBQVEsS0FBSyxNQUFNLENBQUM7QUFDMUIsWUFBTSxpQkFDSixTQUNBLENBQUMsTUFBTSxVQUNQLENBQUMsTUFBTSxZQUNQLENBQUMsTUFBTSxTQUNQLEtBQUssVUFBVSxhQUNmLEtBQUssYUFBYSxXQUFXO0FBQy9CLFlBQU0sYUFBYSxpQkFBaUIsSUFBSTtBQUN4QyxXQUFLLG9CQUFvQixhQUFhLEtBQUssbUJBQW1CLEtBQUssSUFBSSxHQUFHLFlBQVksR0FBRztBQUN6RixVQUFJLEtBQUssSUFBSSxLQUFLLGtCQUFrQixVQUFVLElBQUksTUFBTTtBQUN0RCxhQUFLLGtCQUFrQjtBQUFBLE1BQ3pCO0FBR0EsaUJBQVcsUUFBUSxLQUFLLE9BQU87QUFDN0IsWUFBSSxLQUFLLGtCQUFrQixHQUFHO0FBQzVCLGVBQUssa0JBQWtCLEtBQUssSUFBSSxHQUFHLEtBQUssa0JBQWtCLFNBQVM7QUFDbkUsZUFBSyxpQkFBaUI7QUFBQSxRQUN4QjtBQUdBLGNBQU0sZUFDSixLQUFLLFVBQVUsYUFDZixLQUFLLHVCQUF1QixLQUM1QixLQUFLLGVBQWUsS0FBSyxTQUN6QixDQUFDLEtBQUssWUFDTixDQUFDLEtBQUs7QUFDUixjQUFNLGFBQWEsZUFBZSxJQUFJO0FBQ3RDLGNBQU0sV0FBVyxlQUFlLE1BQU07QUFDdEMsWUFBSSxLQUFLLFdBQVcsWUFBWTtBQUM5QixlQUFLLFdBQVcsS0FBSyxJQUFJLFlBQVksS0FBSyxXQUFXLFlBQVksUUFBUTtBQUFBLFFBQzNFLFdBQVcsS0FBSyxXQUFXLFlBQVk7QUFDckMsZUFBSyxXQUFXLEtBQUssSUFBSSxZQUFZLEtBQUssV0FBVyxZQUFZLFFBQVE7QUFBQSxRQUMzRTtBQUdBLGNBQU0sYUFBYSxLQUFLLFlBQVksS0FBSyxRQUFRLElBQUk7QUFDckQsWUFBSSxLQUFLLFdBQVcsWUFBWTtBQUM5QixlQUFLLFdBQVcsS0FBSyxJQUFJLFlBQVksS0FBSyxXQUFXLFlBQVksR0FBRztBQUFBLFFBQ3RFLFdBQVcsS0FBSyxXQUFXLFlBQVk7QUFDckMsZUFBSyxXQUFXLEtBQUssSUFBSSxZQUFZLEtBQUssV0FBVyxZQUFZLEdBQUc7QUFBQSxRQUN0RTtBQUdBLGNBQU0sV0FBVyxLQUFLLFFBQVEsS0FBSztBQUNuQyxZQUFJLEtBQUssSUFBSSxRQUFRLElBQUksS0FBSztBQUM1QixlQUFLLGVBQWUsS0FBSztBQUFBLFFBQzNCLE9BQU87QUFDTCxlQUFLLGdCQUFnQixXQUFXLEtBQUssSUFBSSxHQUFHLFlBQVksQ0FBRztBQUFBLFFBQzdEO0FBR0EsaUJBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQUksS0FBSyxhQUFhLENBQUMsSUFBSSxHQUFHO0FBQzVCLGlCQUFLLGFBQWEsQ0FBQyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssYUFBYSxDQUFDLElBQUksWUFBWSxHQUFHO0FBQUEsVUFDM0U7QUFBQSxRQUNGO0FBR0EsY0FBTSxxQkFDSCxLQUFLLFVBQVUsY0FBYyxLQUFLLGtCQUFrQixlQUNwRCxLQUFLLFVBQVUsZ0JBQWdCLENBQUMsS0FBSyxVQUFVO0FBQ2xELGNBQU0saUJBQ0gsS0FBSyxXQUFXLEtBQUssVUFDckIsc0JBQXNCLENBQUMsS0FBSyxZQUFZLENBQUMsS0FBSztBQUVqRCxpQkFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsZ0JBQU0sU0FBUyxpQkFBaUIsSUFBSTtBQUNwQyxjQUFJLFdBQVcsS0FBSyxLQUFLLGNBQWMsQ0FBQyxJQUFJLEdBQUc7QUFDN0Msa0JBQU0sWUFBWSxLQUFLLGNBQWMsQ0FBQztBQUN0QyxpQkFBSyxjQUFjLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLGNBQWMsQ0FBQyxJQUFJLFNBQVM7QUFDckUsZ0JBQUksWUFBWSxLQUFLLEtBQUssY0FBYyxDQUFDLE1BQU0sS0FBSyxNQUFNLEdBQUc7QUFDM0QsbUJBQUssTUFBTSxLQUFLLFdBQVc7QUFBQSxZQUM3QjtBQUNBO0FBQUEsVUFDRjtBQUVBLGdCQUFNLFFBQVE7QUFDZCxjQUFJLEtBQUssU0FBUyxDQUFDLElBQUksUUFBUTtBQUM3QixpQkFBSyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksUUFBUSxLQUFLLFNBQVMsQ0FBQyxJQUFJLFlBQVksS0FBSztBQUFBLFVBQzFFLFdBQVcsS0FBSyxTQUFTLENBQUMsSUFBSSxRQUFRO0FBQ3BDLGlCQUFLLFNBQVMsQ0FBQyxJQUFJLEtBQUssSUFBSSxRQUFRLEtBQUssU0FBUyxDQUFDLElBQUksWUFBWSxLQUFLO0FBQUEsVUFDMUU7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLFVBQUksYUFBYTtBQUNqQixpQkFBVyxRQUFRLEtBQUssY0FBYztBQUNwQyxZQUFJLEtBQUssUUFBUSxHQUFHO0FBQ2xCLGdCQUFNLE9BQU8sS0FBSztBQUNsQixlQUFLLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxRQUFRLFNBQVM7QUFDL0MsY0FBSSxPQUFPLEtBQUssS0FBSyxVQUFVLEdBQUc7QUFDaEMsaUJBQUssTUFBTSxLQUFLLFdBQVc7QUFBQSxVQUM3QjtBQUNBLHVCQUFhO0FBQUEsUUFDZixXQUFXLEtBQUssV0FBVyxHQUFHO0FBQzVCLGdCQUFNLFdBQVcsS0FBSztBQUN0QixlQUFLLFdBQVcsS0FBSyxJQUFJLEdBQUcsS0FBSyxXQUFXLFlBQVksS0FBSyxRQUFRO0FBQ3JFLGNBQUksV0FBVyxLQUFLLEtBQUssWUFBWSxHQUFHO0FBQ3RDLGtCQUFNLE9BQU8sS0FBSyxNQUFNLEtBQUssU0FBUztBQUN0QyxnQkFBSSxNQUFNO0FBQ1IsbUJBQUssYUFBYSxLQUFLLFNBQVMsSUFBSTtBQUFBLFlBQ3RDO0FBQUEsVUFDRixPQUFPO0FBQ0wseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLENBQUMsY0FBYyxLQUFLLGFBQWEsU0FBUyxHQUFHO0FBQy9DLGFBQUssZUFBZSxDQUFDO0FBQUEsTUFDdkI7QUFHQSxlQUFTLElBQUksS0FBSyxZQUFZLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNyRCxjQUFNLElBQUksS0FBSyxZQUFZLENBQUM7QUFDNUIsWUFBSSxFQUFFLFFBQVEsR0FBRztBQUNmLFlBQUUsUUFBUSxLQUFLLElBQUksR0FBRyxFQUFFLFFBQVEsU0FBUztBQUFBLFFBQzNDLE9BQU87QUFDTCxZQUFFLFlBQVksWUFBWSxFQUFFO0FBQzVCLGNBQUksRUFBRSxZQUFZLEdBQUc7QUFDbkIsZ0JBQUksRUFBRSxPQUFPO0FBQ1gsbUJBQUssV0FBVyxLQUFLLElBQUksS0FBSyxVQUFVLElBQUk7QUFBQSxZQUM5QztBQUNBLGlCQUFLLFlBQVksT0FBTyxHQUFHLENBQUM7QUFBQSxVQUM5QjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLGdCQUFnQixHQUFHO0FBQzFCLGFBQUssZ0JBQWdCLEtBQUssSUFBSSxHQUFHLEtBQUssZ0JBQWdCLFNBQVM7QUFDL0QsWUFBSSxLQUFLLGtCQUFrQixHQUFHO0FBQzVCLGVBQUssaUJBQWlCO0FBQUEsUUFDeEI7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLFVBQVUsV0FBVztBQUM1QixhQUFLLGNBQWM7QUFDbkIsWUFBSSxLQUFLLGNBQWMsR0FBRztBQUN4QixlQUFLLFFBQVE7QUFDYixnQkFBTSxPQUFPLEtBQUssTUFBTSxLQUFLLFVBQVU7QUFDdkMsY0FBSSxLQUFLLFNBQVM7QUFDaEIsaUJBQUssZ0JBQWdCO0FBQ3JCLGlCQUFLLG1CQUFtQjtBQUN4QixpQkFBSyxNQUFNLEtBQUssWUFBWTtBQUFBLFVBQzlCLE9BQU87QUFDTCxpQkFBSyxnQkFBZ0IsR0FBRyxLQUFLLElBQUk7QUFDakMsaUJBQUssbUJBQW1CLHNCQUFpQixLQUFLLElBQUk7QUFDbEQsaUJBQUssaUJBQWlCO0FBQ3RCLGlCQUFLLFVBQVUsS0FBSztBQUFBLFVBQ3RCO0FBQ0EsZUFBSyxPQUFPO0FBQUEsUUFDZDtBQUFBLE1BQ0YsV0FBVyxLQUFLLFVBQVUsWUFBWTtBQUNwQyxhQUFLLGNBQWM7QUFDbkIsWUFBSSxLQUFLLGNBQWMsR0FBRztBQUN4QixlQUFLLFFBQVE7QUFDYixlQUFLLFlBQVk7QUFBQSxRQUNuQjtBQUFBLE1BQ0YsV0FBVyxLQUFLLFVBQVUsWUFBWTtBQUNwQyxhQUFLLGNBQWM7QUFDbkIsWUFBSSxLQUFLLGNBQWMsR0FBRztBQUN4QixlQUFLLHVCQUF1QjtBQUFBLFFBQzlCO0FBQUEsTUFDRixXQUFXLEtBQUssVUFBVSxXQUFXO0FBQ25DLFlBQUksS0FBSyxzQkFBc0IsR0FBRztBQUNoQyxlQUFLLHNCQUFzQixLQUFLLElBQUksR0FBRyxLQUFLLHNCQUFzQixTQUFTO0FBQzNFLGNBQUksS0FBSyx3QkFBd0IsR0FBRztBQUNsQyxpQkFBSyxZQUFZO0FBQUEsVUFDbkI7QUFBQSxRQUNGLE9BQU87QUFDTCxnQkFBTSxPQUFPLEtBQUssTUFBTSxLQUFLLFVBQVU7QUFDdkMsY0FBSSxRQUFRLENBQUMsS0FBSyxTQUFTO0FBQ3pCLGlCQUFLLFdBQVc7QUFDaEIsZ0JBQUksS0FBSyxXQUFXLEdBQUc7QUFDckIsbUJBQUssVUFBVSxJQUFJO0FBQUEsWUFDckI7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxVQUFVLE1BQXdCO0FBQ3hDLFlBQU0sU0FBUyxLQUFLLGVBQWU7QUFHbkMsWUFBTSxXQUNKLEtBQUsscUJBQ0wsZUFBZSxNQUFNO0FBQUEsUUFDbkIsY0FBYyxLQUFLO0FBQUEsUUFDbkIsVUFBVTtBQUFBLFFBQ1YsS0FBSyxLQUFLO0FBQUEsUUFDVixvQkFBb0IsT0FBTztBQUFBLFFBQzNCLGFBQWEsS0FBSyx1QkFBdUIsS0FBSyxLQUFLO0FBQUEsUUFDbkQsY0FBYyxLQUFLLE1BQU0sS0FBSyxzQkFBc0IsS0FBSyxJQUFJLEdBQUcsT0FBTyxNQUFNLENBQUMsSUFBSTtBQUFBLE1BQ3BGLENBQUM7QUFFSCxVQUFJLFNBQVMsYUFBYSxDQUFDLEtBQUssUUFBUTtBQUN0QyxhQUFLLFNBQVM7QUFDZCxhQUFLLGNBQWMsTUFBTSxVQUFVLEdBQUc7QUFDdEMsYUFBSyxtQkFBbUIsR0FBRyxLQUFLLElBQUk7QUFDcEMsYUFBSyxNQUFNLEtBQUssV0FBVztBQUMzQixhQUFLLG9CQUFvQixFQUFFLEdBQUcsVUFBVSxXQUFXLE1BQU07QUFDekQsYUFBSyxpQkFBaUI7QUFDdEIsYUFBSyxVQUFVLEtBQUs7QUFDcEIsYUFBSyxPQUFPO0FBQ1o7QUFBQSxNQUNGO0FBRUEsV0FBSyxvQkFBb0I7QUFFekIsY0FBUSxTQUFTLFFBQVE7QUFBQSxRQUN2QixLQUFLO0FBQ0gsZUFBSyxrQkFBa0IsS0FBSyxLQUFLO0FBQ2pDO0FBQUEsUUFDRixLQUFLO0FBQ0gsZUFBSyxpQkFBaUIsS0FBSyxPQUFPLElBQUk7QUFDdEM7QUFBQSxRQUNGLEtBQUs7QUFDSCxjQUFJLE9BQU8sV0FBVyxHQUFHO0FBQ3ZCLGlCQUFLLGtCQUFrQixLQUFLLEtBQUs7QUFBQSxVQUNuQyxPQUFPO0FBQ0wsaUJBQUssaUJBQWlCLEtBQUssT0FBTyxLQUFLO0FBQUEsVUFDekM7QUFDQTtBQUFBLFFBQ0YsS0FBSztBQUNILGNBQUksS0FBSyx1QkFBdUIsS0FBSyxLQUFLLEdBQUc7QUFDM0MsaUJBQUssc0JBQXNCLEtBQUssS0FBSztBQUFBLFVBQ3ZDLE9BQU87QUFDTCxpQkFBSyxpQkFBaUIsS0FBSyxPQUFPLEtBQUs7QUFBQSxVQUN6QztBQUNBO0FBQUEsUUFDRixLQUFLO0FBQUEsUUFDTDtBQUNFLGVBQUssaUJBQWlCLEtBQUssT0FBTyxLQUFLO0FBQ3ZDO0FBQUEsTUFDSjtBQUFBLElBQ0Y7QUFBQSxJQUVPLFNBQWU7QUFDcEIsWUFBTSxnQkFBZ0IsS0FBSyxNQUFNLEtBQUssVUFBVTtBQUNoRCxZQUFNLG9CQUFvQixLQUFLLHNCQUFzQjtBQUNyRCxZQUFNLGVBQ0osS0FBSyxVQUFVLGFBQWEsQ0FBQyxxQkFBcUIsaUJBQWlCLENBQUMsY0FBYyxVQUM5RSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxJQUFJLEtBQUssVUFBVSxLQUFLLElBQUksS0FBSyxLQUFLLGNBQWMsQ0FBQyxDQUFDLElBQzlFO0FBRU4sWUFBTSxRQUFxQjtBQUFBLFFBQ3pCLE9BQU8sS0FBSztBQUFBLFFBQ1osT0FBTyxLQUFLO0FBQUEsUUFDWixLQUFLLEtBQUs7QUFBQSxRQUNWLFlBQVksS0FBSztBQUFBLFFBQ2pCLFVBQVUsS0FBSztBQUFBLFFBQ2YsY0FBYyxLQUFLO0FBQUEsUUFDbkIsWUFBWSxLQUFLO0FBQUEsUUFDakIsWUFBWSxLQUFLO0FBQUEsUUFDakIsT0FBTyxLQUFLO0FBQUEsUUFDWixhQUFhLEtBQUs7QUFBQSxRQUNsQixjQUFjLEtBQUs7QUFBQSxRQUNuQixVQUFVLEtBQUs7QUFBQSxRQUNmLGdCQUFnQixLQUFLO0FBQUEsUUFDckIsa0JBQWtCLEtBQUs7QUFBQSxRQUN2QixTQUFTLEtBQUs7QUFBQSxRQUNkLGVBQWUsS0FBSztBQUFBLFFBQ3BCO0FBQUEsUUFDQTtBQUFBLFFBQ0EsaUJBQWlCLEtBQUs7QUFBQSxNQUN4QjtBQUNBLFdBQUssU0FBUyxPQUFPLEtBQUs7QUFBQSxJQUM1QjtBQUFBLElBRU8sYUFBMEI7QUFDL0IsWUFBTSxRQUFRLEtBQUssTUFBTSxDQUFDO0FBQzFCLFlBQU0sZ0JBQWdCLEtBQUssTUFBTSxLQUFLLFVBQVU7QUFDaEQsWUFBTSxlQUNKLEtBQUssVUFBVSxhQUNmLEtBQUssdUJBQXVCLEtBQzVCLEtBQUssZUFBZSxLQUNwQixDQUFDLE1BQU0sWUFDUCxDQUFDLE1BQU07QUFDVCxZQUFNLGNBQWMsS0FBSyxlQUFlLEVBQUU7QUFDMUMsWUFBTSxVQUFVLEtBQUssWUFBWSxLQUFLO0FBQ3RDLFlBQU0sWUFBWSxLQUFLLGFBQWEsS0FBSztBQUN6QyxZQUFNLFdBQ0osTUFBTSxNQUFNLFdBQVcsTUFBTSxNQUFNLFVBQVUsS0FBSyxVQUFVLGdCQUN4RCxhQUFhLE1BQU0sS0FBSyxJQUN4QjtBQUVOLGFBQU87QUFBQSxRQUNMLE9BQU8sS0FBSztBQUFBLFFBQ1osT0FBTyxLQUFLO0FBQUEsUUFDWixLQUFLLEtBQUs7QUFBQSxRQUNWLGNBQWMsS0FBSztBQUFBLFFBQ25CLGFBQWEsTUFBTTtBQUFBLFFBQ25CLGNBQWMsTUFBTTtBQUFBLFFBQ3BCLGdCQUFnQixNQUFNO0FBQUEsUUFDdEIsaUJBQWlCLFdBQVcsU0FBUyxjQUFjLE1BQU0sU0FBUyxLQUFLO0FBQUEsUUFDdkU7QUFBQSxRQUNBLGdCQUFnQixlQUFlLFFBQVE7QUFBQSxRQUN2QyxrQkFBa0IsS0FBSztBQUFBLFFBQ3ZCLFNBQVMsS0FBSyxVQUFVLGFBQWEsQ0FBQyxNQUFNLFVBQVUsQ0FBQyxNQUFNLFlBQVksQ0FBQyxNQUFNO0FBQUEsUUFDaEYsUUFBUSxnQkFBZ0IsTUFBTSxRQUFRO0FBQUEsUUFDdEM7QUFBQSxRQUNBLFVBQVUsTUFBTSxTQUFTLFFBQVE7QUFBQSxRQUNqQyxVQUFVLGdCQUFnQixLQUFLLGFBQWEsS0FBSztBQUFBLFFBQ2pEO0FBQUEsUUFDQSxTQUFTO0FBQUEsUUFDVCxTQUFTLGdCQUFnQixnQkFBZ0I7QUFBQSxRQUN6QyxVQUFVO0FBQUEsUUFDVixhQUFhLGdCQUFnQixLQUFLLHVCQUF1QixDQUFDO0FBQUEsUUFDMUQsY0FBYztBQUFBLFFBQ2QsVUFBVSxLQUFLO0FBQUEsUUFDZixjQUFjLE1BQU0sUUFBUTtBQUFBLFFBQzVCLG9CQUFvQixLQUFLLE1BQU0sTUFBTSxDQUFDLEVBQUUsTUFBTSxDQUFDLE1BQU0sRUFBRSxRQUFRLFdBQVc7QUFBQSxRQUMxRSxlQUFlLEtBQUs7QUFBQSxRQUNwQixPQUFPLEVBQUUsR0FBRyxLQUFLLE1BQU07QUFBQSxNQUN6QjtBQUFBLElBQ0Y7QUFBQSxJQUVPLGNBQTRCO0FBQ2pDLFlBQU0sUUFBUSxLQUFLLE1BQU0sQ0FBQztBQUMxQixZQUFNLFdBQ0osTUFBTSxNQUFNLFdBQVcsTUFBTSxNQUFNLFVBQVUsS0FBSyxVQUFVLGdCQUN4RCxhQUFhLE1BQU0sS0FBSyxFQUFFLGVBQzFCO0FBQ04sWUFBTSxTQUNKLEtBQUssVUFBVSxVQUNYLFVBQ0EsS0FBSyxVQUFVLGVBQ2IsYUFDQTtBQUNSLGFBQU87QUFBQSxRQUNMO0FBQUEsUUFDQSxPQUFPLEtBQUs7QUFBQSxRQUNaLE9BQU8sS0FBSztBQUFBLFFBQ1osS0FBSyxLQUFLO0FBQUEsUUFDVixjQUFjLEtBQUs7QUFBQSxRQUNuQixPQUFPLE1BQU07QUFBQSxRQUNiLE9BQU8sTUFBTSxTQUFTLGNBQWMsSUFBSTtBQUFBLFFBQ3hDLFlBQVksS0FBSztBQUFBLFFBQ2pCLFlBQVksS0FBSztBQUFBLFFBQ2pCLFFBQVE7QUFBQSxVQUNOLE9BQU8sTUFBTTtBQUFBLFVBQ2IsUUFBUSxNQUFNO0FBQUEsVUFDZCxVQUFVLE1BQU07QUFBQSxVQUNoQjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLE9BQU8sS0FBSyxNQUFNLElBQUksQ0FBQyxPQUFPO0FBQUEsVUFDNUIsTUFBTSxFQUFFO0FBQUEsVUFDUixPQUFPLEVBQUU7QUFBQSxVQUNULFFBQVEsRUFBRTtBQUFBLFVBQ1YsVUFBVSxFQUFFO0FBQUEsVUFDWixPQUFPLEVBQUU7QUFBQSxRQUNYLEVBQUU7QUFBQSxRQUNGLFlBQVksS0FBSyxVQUFVLGNBQWM7QUFBQSxNQUMzQztBQUFBLElBQ0Y7QUFBQSxJQUVRLFNBQWU7QUFDckIsV0FBSyxXQUFXLEtBQUssV0FBVyxDQUFDO0FBQUEsSUFDbkM7QUFBQSxFQUNGOzs7QUMzaENBLFdBQVMsYUFBYSxHQUFtQjtBQUN2QyxVQUFNLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDO0FBQ3BDLFdBQU8sSUFBSSxLQUFLLElBQUksSUFBSSxHQUFHLENBQUM7QUFBQSxFQUM5QjtBQUVBLFdBQVMsZUFBZSxHQUFtQjtBQUN6QyxVQUFNLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDO0FBQ3BDLFdBQU8sSUFBSSxNQUFNLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUcsQ0FBQyxJQUFJO0FBQUEsRUFDakU7QUFFQSxXQUFTLFlBQVksR0FBbUI7QUFDdEMsVUFBTSxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLENBQUMsQ0FBQztBQUNwQyxVQUFNLEtBQUs7QUFDWCxVQUFNLEtBQUssS0FBSztBQUNoQixXQUFPLElBQUksS0FBSyxLQUFLLElBQUksSUFBSSxHQUFHLENBQUMsSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLEdBQUcsQ0FBQztBQUFBLEVBQzdEO0FBRUEsV0FBUyxZQUFZLEdBQW1CO0FBQ3RDLFVBQU0sSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUM7QUFDcEMsV0FBTyxLQUFLLElBQUksTUFBTSxJQUFJO0FBQUEsRUFDNUI7QUFjQSxNQUFNLGdCQUFnQixFQUFFLEdBQUcsR0FBRyxHQUFHLElBQUksR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUdwRCxNQUFNLFVBQVU7QUFDaEIsTUFBTSxlQUFlO0FBRWQsTUFBTSxnQkFBTixNQUFvQjtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLElBQ0EsU0FBc0I7QUFBQSxNQUM1QixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxTQUFTO0FBQUEsTUFDVCxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ1EsY0FBb0M7QUFBQSxJQUNwQyxRQUFRO0FBQUEsSUFDUixTQUFTO0FBQUEsSUFDVCxNQUFNO0FBQUEsSUFDTixjQUE0QixDQUFDO0FBQUEsSUFDN0IsU0FBUyxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxJQUMxQixVQUFVO0FBQUEsSUFDVixjQUFjO0FBQUEsSUFDZCxVQUFVLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLElBQzNCLGVBQWU7QUFBQSxJQUNmLGFBQWE7QUFBQSxJQUNiLFlBQVk7QUFBQSxJQUNaLFdBQXNCLENBQUM7QUFBQSxJQUN2QixpQkFBaUIsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxJQUVsRCxZQUFZLFFBQTJCO0FBQ3JDLFdBQUssU0FBUztBQUNkLFlBQU0sTUFBTSxPQUFPLFdBQVcsSUFBSTtBQUNsQyxVQUFJLENBQUMsS0FBSztBQUNSLGNBQU0sSUFBSSxNQUFNLGlDQUFpQztBQUFBLE1BQ25EO0FBQ0EsV0FBSyxNQUFNO0FBQ1gsV0FBSyxPQUFPO0FBQUEsSUFDZDtBQUFBLElBRUEsTUFBYSxhQUE0QjtBQUN2QyxZQUFNLFVBQVUsQ0FBQyxRQUNmLElBQUksUUFBUSxDQUFDLFlBQVk7QUFDdkIsY0FBTSxNQUFNLElBQUksTUFBTTtBQUN0QixZQUFJLFNBQVMsTUFBTSxRQUFRLEdBQUc7QUFDOUIsWUFBSSxVQUFVLE1BQU0sUUFBUSxJQUFJO0FBQ2hDLFlBQUksTUFBTTtBQUFBLE1BQ1osQ0FBQztBQUVILFlBQU0sQ0FBQyxXQUFXLFVBQVUsT0FBTyxTQUFTLFdBQVcsSUFBSSxNQUFNLFFBQVEsSUFBSTtBQUFBLFFBQzNFLFFBQVEsbUNBQW1DO0FBQUEsUUFDM0MsUUFBUSw4QkFBOEI7QUFBQSxRQUN0QyxRQUFRLDhCQUE4QjtBQUFBLFFBQ3RDLFFBQVEsZ0NBQWdDO0FBQUEsUUFDeEMsUUFBUSxrQ0FBa0M7QUFBQSxNQUM1QyxDQUFDO0FBQ0QsV0FBSyxTQUFTLEVBQUUsV0FBVyxVQUFVLE9BQU8sU0FBUyxZQUFZO0FBQ2pFLFVBQUksV0FBVztBQUNiLGFBQUssY0FBYyxLQUFLLElBQUksY0FBYyxXQUFXLFFBQVE7QUFBQSxNQUMvRDtBQUFBLElBQ0Y7QUFBQSxJQUVPLFNBQWU7QUFDcEIsWUFBTSxPQUFPLEtBQUssT0FBTyxzQkFBc0I7QUFDL0MsWUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxLQUFLLFNBQVMsT0FBTyxVQUFVLENBQUM7QUFDbkUsWUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxLQUFLLFVBQVUsT0FBTyxXQUFXLENBQUM7QUFDckUsV0FBSyxNQUFNLEtBQUssSUFBSSxPQUFPLG9CQUFvQixHQUFHLENBQUM7QUFDbkQsV0FBSyxRQUFRO0FBQ2IsV0FBSyxTQUFTO0FBQ2QsV0FBSyxPQUFPLFFBQVEsS0FBSyxNQUFNLElBQUksS0FBSyxHQUFHO0FBQzNDLFdBQUssT0FBTyxTQUFTLEtBQUssTUFBTSxJQUFJLEtBQUssR0FBRztBQUM1QyxXQUFLLGNBQWM7QUFBQSxJQUNyQjtBQUFBLElBRVEsZ0JBQXNCO0FBQzVCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFdBQVcsSUFBSSxJQUFJO0FBQ3pCLFlBQU0sVUFBVSxJQUFJLE9BQU8sSUFBSTtBQUMvQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxZQUFZO0FBRWpCLFlBQU0sS0FBSyxJQUFJO0FBRWYsVUFBSSxVQUFVO0FBTVosY0FBTSxVQUFVLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLElBQUksS0FBSyxDQUFDO0FBQ3BELGNBQU1DLGVBQWMsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksSUFBSSxJQUFJLENBQUM7QUFDdkQsY0FBTSxVQUFVLFVBQVU7QUFDMUIsY0FBTSxVQUFVLElBQUlBO0FBQ3BCLGNBQU1DLFNBQVEsS0FBSyxJQUFJLEtBQUssVUFBVSxPQUFPO0FBQzdDLGNBQU0sU0FBUyxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksTUFBTUEsU0FBUSxHQUFHLENBQUM7QUFDekQsY0FBTSxXQUFXLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxJQUFJLEtBQUssQ0FBQztBQUdsRCxjQUFNQyxXQUFVLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxJQUFJLEtBQUssQ0FBQyxDQUFDO0FBQ2pFLGNBQU0sYUFBYSxLQUFLLE1BQU0sS0FBSyxNQUFNO0FBQ3pDLGNBQU1DLFlBQVcsS0FBSyxNQUFNLEtBQUssTUFBTTtBQUN2QyxjQUFNLGVBQWUsS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLE1BQU9ELFdBQVUsTUFBTyxNQUFNLENBQUM7QUFDNUUsY0FBTSxXQUFXLEtBQUs7QUFDdEIsY0FBTSxXQUFXLEtBQUs7QUFDdEIsY0FBTUUsWUFBVyxLQUFLLE1BQU0sV0FBVyxLQUFLLE1BQU07QUFDbEQsY0FBTUMsY0FBYSxLQUFLLE1BQU0sS0FBSyxNQUFNO0FBQ3pDLGNBQU1DLFdBQVVILFlBQVdDLFlBQVdDO0FBQ3RDLGNBQU1FLGtCQUFpQixLQUFLLElBQUksSUFBSSxLQUFLLElBQUksS0FBSyxlQUFlTCxXQUFVLFdBQVcsTUFBTSxHQUFHLENBQUM7QUFHaEcsY0FBTU0sVUFBUyxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sSUFBSSxLQUFLLENBQUMsQ0FBQztBQUMvRCxjQUFNQyxlQUFjUCxXQUFVTSxXQUFVO0FBQ3hDLGNBQU1FLFdBQVUsVUFBVUosV0FBVSxNQUFNO0FBRzFDLGNBQU1LLFVBQVMsS0FBSyxJQUFJLEtBQUssSUFBSSxXQUFXLENBQUM7QUFDN0MsY0FBTUMsZUFBYyxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksTUFBT0QsVUFBUyxNQUFPLE1BQU0sQ0FBQztBQUMxRSxjQUFNRSxXQUFVLEtBQUtEO0FBQ3JCLGNBQU1FLFdBQVUsS0FBS0Y7QUFDckIsY0FBTUcsVUFBUyxLQUFLLElBQUksS0FBSyxNQUFNRCxXQUFVLEtBQUssTUFBTSxHQUFHLEtBQUssTUFBTSxNQUFNLE1BQU0sQ0FBQztBQUNuRixjQUFNRSxZQUFXLEtBQUssTUFBTUwsVUFBUyxJQUFJO0FBQ3pDLGNBQU1NLGFBQVksS0FBSyxNQUFNLEtBQUssTUFBTTtBQUN4QyxjQUFNQyxVQUFTLFVBQVVILFVBQVMsTUFBTSxLQUFLLE1BQU0sSUFBSSxNQUFNO0FBRzdELGNBQU0sWUFBWUwsV0FBVUosV0FBVTtBQUN0QyxjQUFNLFFBQVFZLFVBQVNILFVBQVM7QUFDaEMsY0FBTSxXQUFXLEtBQUssSUFBSSxLQUFLLFFBQVEsU0FBUztBQUNoRCxjQUFNSSxjQUFhLFlBQVksV0FBVztBQUUxQyxjQUFNQyxlQUFjLFdBQVdsQixXQUFVO0FBQ3pDLGNBQU1tQixZQUFXRjtBQUdqQixjQUFNLGNBQWMsSUFBSSxLQUFLLFdBQVdqQjtBQUN4QyxhQUFLLFVBQVUsS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUssY0FBYyxFQUFFLENBQUM7QUFDNUQsYUFBSyxTQUFTLEVBQUUsR0FBRyxJQUFJLEdBQUdpQixZQUFXO0FBQ3JDLGFBQUssY0FBYyxLQUFLO0FBQUEsVUFDdEIsUUFBUSxLQUFLLE1BQU0sS0FBSyxNQUFNO0FBQUEsVUFDOUJFLFlBQVdmLFdBQVUsTUFBTSxLQUFLLE1BQU0sS0FBSyxNQUFNO0FBQUEsUUFDbkQ7QUFDQSxhQUFLLFVBQVUsRUFBRSxHQUFHLElBQUksR0FBR2EsWUFBVztBQUN0QyxhQUFLLGVBQWU7QUFFcEIsY0FBTUcsV0FBVSxLQUFLWCxVQUFTO0FBQzlCLGNBQU0scUJBQXFCVyxXQUFVTixhQUFZTCxVQUFTSyxhQUFZO0FBQ3RFLGNBQU0sZ0JBQWdCLEtBQUssSUFBSSxLQUFLSixlQUFjRCxVQUFTSyxZQUFXSCxXQUFVLE1BQU0sR0FBRztBQUV6RixjQUFNVSxpQkFBZ0IsQ0FBQyxNQUFjLFVBQThCO0FBQUEsVUFDakU7QUFBQSxVQUNBO0FBQUEsVUFDQSxNQUFNckI7QUFBQSxVQUNOLE1BQU1JO0FBQUEsVUFDTixRQUFRO0FBQUEsVUFDUixVQUFVSDtBQUFBLFVBQ1YsU0FBU0U7QUFBQSxVQUNULFFBQVE7QUFBQSxVQUNSLFFBQVEsT0FBT0MsV0FBVSxNQUFNSCxZQUFXQyxZQUFXO0FBQUEsVUFDckQsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsYUFBYUc7QUFBQSxVQUNiLFNBQVM7QUFBQSxRQUNYO0FBRUEsYUFBSyxjQUFjO0FBQUEsVUFDakI7QUFBQTtBQUFBLFlBRUUsTUFBTTtBQUFBLFlBQ04sTUFBTVc7QUFBQSxZQUNOLE1BQU1QO0FBQUEsWUFDTixNQUFNSTtBQUFBLFlBQ04sUUFBUTtBQUFBLFlBQ1IsVUFBVUM7QUFBQSxZQUNWLFFBQVE7QUFBQSxZQUNSLFFBQVFFLFVBQVM7QUFBQSxZQUNqQixPQUFPTDtBQUFBLFlBQ1AsT0FBT0M7QUFBQSxZQUNQLFdBQVdGO0FBQUEsWUFDWCxhQUFhLEtBQUssSUFBSSxJQUFJLGFBQWE7QUFBQSxZQUN2QyxTQUFTSztBQUFBLFVBQ1g7QUFBQTtBQUFBLFVBRUFNLGVBQWNILGNBQWFDLFNBQVE7QUFBQTtBQUFBLFVBRW5DRSxlQUFjLEtBQUtkLGFBQVlDLFFBQU87QUFBQTtBQUFBLFVBRXRDYSxlQUFjLEtBQUtkLGFBQVlDLFFBQU87QUFBQTtBQUFBLFVBRXRDYSxlQUFjLElBQUlILGNBQWFDLFNBQVE7QUFBQSxRQUN6QztBQUNBO0FBQUEsTUFDRjtBQUdBLFlBQU0sVUFBVSxJQUFJO0FBQ3BCLFlBQU0sY0FBYyxVQUFVLEtBQUs7QUFDbkMsWUFBTSxRQUFRLElBQUk7QUFHbEIsWUFBTSxjQUFjLFVBQ2hCLEtBQUssSUFBSSxNQUFNLElBQUksR0FBRyxJQUN0QixLQUFLLElBQUksTUFBTSxLQUFLLElBQUksSUFBSSxNQUFNLElBQUksR0FBRyxJQUFJLElBQUk7QUFDckQsWUFBTSxVQUFVLEtBQUs7QUFDckIsWUFBTSxVQUFVLEtBQUs7QUFDckIsWUFBTSxZQUFZLFVBQVUsS0FBSztBQUVqQyxZQUFNLFVBQVUsVUFBVSxNQUFNLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxJQUFJLEtBQUssQ0FBQyxDQUFDO0FBQ2xGLFlBQU0sV0FBVyxVQUFVLEtBQUs7QUFDaEMsWUFBTSxXQUFXLEtBQUssTUFBTSxXQUFXLFVBQVUsS0FBSyxHQUFHO0FBQ3pELFlBQU0sYUFBYSxVQUFVLEtBQUs7QUFDbEMsWUFBTSxVQUFVLFdBQVcsV0FBVztBQUN0QyxZQUFNLGlCQUFpQixLQUFLLElBQUksSUFBSSxLQUFLLElBQUksS0FBSyxjQUFjLFVBQVUsVUFBVSxNQUFNLEdBQUcsQ0FBQztBQUc5RixZQUFNLFNBQVMsVUFBVSxLQUFLLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxJQUFJLEtBQUssQ0FBQyxDQUFDO0FBQzlFLFlBQU0sY0FBYyxVQUFVLFVBQVU7QUFDeEMsWUFBTSxXQUFXLFVBQVUsSUFBSSxNQUFNLFVBQVU7QUFHL0MsWUFBTSxjQUFjLFVBQ2hCLEtBQUssSUFBSSxNQUFNLElBQUksR0FBRyxJQUN0QixLQUFLLElBQUksS0FBSyxLQUFLLElBQUksSUFBSSxNQUFNLElBQUksR0FBRyxJQUFJLElBQUk7QUFDcEQsWUFBTSxVQUFVLEtBQUs7QUFDckIsWUFBTSxVQUFVLEtBQUs7QUFDckIsWUFBTSxZQUFZLFVBQVUsS0FBSztBQUNqQyxZQUFNLFVBQVUsVUFBVSxNQUFNO0FBQ2hDLFlBQU0sV0FBVyxVQUFVLE1BQU07QUFDakMsWUFBTSxTQUFTLEtBQUssSUFBSSxJQUFJLElBQUksVUFBVSxRQUFRO0FBQ2xELFlBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxNQUFNLFdBQVcsVUFBVSxLQUFLLEdBQUcsR0FBRyxVQUFVLEtBQUssR0FBRztBQUNyRixZQUFNLFNBQVMsUUFBUSxTQUFTLE9BQU8sVUFBVSxJQUFJO0FBR3JELFlBQU0sU0FBUyxVQUFVLFVBQVU7QUFDbkMsWUFBTSxTQUFTLFNBQVMsU0FBUztBQUNqQyxZQUFNLGFBQWEsVUFBVSxTQUFTLFVBQVU7QUFHaEQsWUFBTSxjQUFjLEtBQUssSUFBSSxVQUFVLE1BQU0sSUFBSSxLQUFLLElBQUksSUFBSSxNQUFNLEdBQUcsQ0FBQztBQUN4RSxZQUFNLFdBQVcsS0FBSztBQUFBLFFBQ3BCLFVBQVUsTUFBTTtBQUFBLFFBQ2hCLEtBQUssSUFBSSxRQUFRLFVBQVUsTUFBTSxJQUFJLFVBQVU7QUFBQSxNQUNqRDtBQUdBLFdBQUssVUFBVSxVQUFVLE1BQU07QUFDL0IsV0FBSyxTQUFTLEVBQUUsR0FBRyxJQUFJLEdBQUcsV0FBVztBQUNyQyxXQUFLLGNBQWMsVUFDZixLQUFLLElBQUksU0FBUyxJQUFJLGFBQWEsRUFBRSxJQUNyQyxLQUFLLElBQUksU0FBUyxJQUFJLGFBQWEsR0FBRztBQUMxQyxXQUFLLGVBQWUsS0FBSyxRQUFRLENBQUM7QUFDbEMsV0FBSyxVQUFVO0FBQUEsUUFDYixHQUFHLEtBQUs7QUFBQSxRQUNSLEdBQUcsS0FBSyxPQUFPO0FBQUEsTUFDakI7QUFFQSxZQUFNLFVBQVUsS0FBSyxTQUFTO0FBQzlCLFlBQU0sV0FBVyxLQUFLLE1BQU0sVUFBVSxXQUFXLFVBQVUsVUFBVTtBQUVyRSxZQUFNLGdCQUFnQixDQUFDLE1BQWMsVUFBOEI7QUFBQSxRQUNqRTtBQUFBLFFBQ0E7QUFBQSxRQUNBLE1BQU07QUFBQSxRQUNOLE1BQU07QUFBQSxRQUNOLFFBQVE7QUFBQSxRQUNSLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULFFBQVE7QUFBQSxRQUNSLFFBQVEsT0FBTyxVQUFVLE1BQU0sV0FBVyxXQUFXO0FBQUEsUUFDckQsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsV0FBVztBQUFBLFFBQ1gsYUFBYTtBQUFBLFFBQ2IsU0FBUztBQUFBLE1BQ1g7QUFFQSxXQUFLLGNBQWM7QUFBQSxRQUNqQjtBQUFBO0FBQUEsVUFFRSxNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixRQUFRO0FBQUEsVUFDUixVQUFVO0FBQUEsVUFDVixRQUFRLFVBQVUsWUFBWSxTQUFTLFlBQVk7QUFBQSxVQUNuRCxRQUFRLFVBQVUsVUFBVSxJQUFJO0FBQUEsVUFDaEMsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsYUFBYSxLQUFLLElBQUksS0FBSyxjQUFjLFNBQVMsV0FBVyxVQUFVLE1BQU0sR0FBRztBQUFBLFVBQ2hGLFNBQVM7QUFBQSxRQUNYO0FBQUE7QUFBQSxRQUVBLGNBQWMsYUFBYSxRQUFRO0FBQUE7QUFBQSxRQUVuQyxjQUFjLEtBQUssWUFBWSxPQUFPO0FBQUE7QUFBQSxRQUV0QyxjQUFjLEtBQUssWUFBWSxPQUFPO0FBQUE7QUFBQSxRQUV0QyxjQUFjLElBQUksYUFBYSxRQUFRO0FBQUEsTUFDekM7QUFBQSxJQUNGO0FBQUEsSUFFTyxrQkFBa0IsV0FBNkM7QUFDcEUsWUFBTSxJQUFJLEtBQUssWUFBWSxTQUFTLEtBQUssS0FBSyxZQUFZLENBQUM7QUFDM0QsYUFBTyxFQUFFLEdBQUcsRUFBRSxNQUFNLEdBQUcsRUFBRSxLQUFLO0FBQUEsSUFDaEM7QUFBQSxJQUVPLGlCQUEyQztBQUNoRCxhQUFPLEVBQUUsR0FBRyxLQUFLLE9BQU87QUFBQSxJQUMxQjtBQUFBLElBRU8saUJBQWlCLFdBQXlCO0FBQy9DLFlBQU0sU0FBUyxLQUFLLFlBQVksU0FBUztBQUN6QyxVQUFJLENBQUMsT0FBUTtBQUNiLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGNBQU0sUUFBUyxLQUFLLEtBQUssSUFBSSxJQUFLLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDdkQsY0FBTSxRQUFRLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDbkMsYUFBSyxTQUFTLEtBQUs7QUFBQSxVQUNqQixHQUFHLE9BQU8sVUFBVSxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDM0MsR0FBRyxPQUFPLFVBQVUsS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQzNDLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSTtBQUFBLFVBQ3RCLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxRQUFRO0FBQUEsVUFDOUIsTUFBTTtBQUFBLFVBQ04sU0FBUyxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDaEMsTUFBTSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDNUIsS0FBSyxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQUEsUUFDNUIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFTyxnQkFBZ0IsSUFBa0I7QUFDdkMsZUFBUyxJQUFJLEtBQUssU0FBUyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDbEQsY0FBTSxJQUFJLEtBQUssU0FBUyxDQUFDO0FBQ3pCLFVBQUUsUUFBUTtBQUNWLFlBQUksRUFBRSxRQUFRLEVBQUUsU0FBUztBQUN2QixlQUFLLFNBQVMsT0FBTyxHQUFHLENBQUM7QUFDekI7QUFBQSxRQUNGO0FBQ0EsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLE1BQU0sTUFBTTtBQUNkLFVBQUUsTUFBTTtBQUFBLE1BQ1Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxxQkFBcUIsU0FBaUIsU0FBMEI7QUFDckUsWUFBTSxPQUFPLEtBQUssT0FBTyxzQkFBc0I7QUFDL0MsWUFBTSxJQUFJLFVBQVUsS0FBSztBQUN6QixZQUFNLElBQUksVUFBVSxLQUFLO0FBQ3pCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsYUFBTyxLQUFLLEVBQUUsS0FBSyxLQUFLLEVBQUUsSUFBSSxFQUFFLEtBQUssS0FBSyxFQUFFLEtBQUssS0FBSyxFQUFFLElBQUksRUFBRTtBQUFBLElBQ2hFO0FBQUEsSUFFTyxPQUFPLE9BQTBCO0FBQ3RDLFlBQU0sTUFBTSxLQUFLO0FBQ2pCLFVBQUksS0FBSztBQUNULFVBQUksTUFBTSxLQUFLLEtBQUssS0FBSyxHQUFHO0FBRTVCLFdBQUssZUFBZSxLQUFLLE1BQU0sT0FBTztBQUV0QyxVQUFJLE1BQU0sVUFBVSxTQUFTO0FBQzNCLGFBQUssY0FBYyxLQUFLLEtBQUs7QUFDN0IsWUFBSSxLQUFLLGNBQWM7QUFDckIsZUFBSyxhQUFhLEtBQUssS0FBSztBQUFBLFFBQzlCO0FBQ0EsYUFBSyxVQUFVLEtBQUssS0FBSztBQUN6QixhQUFLLGlCQUFpQixLQUFLLEtBQUs7QUFDaEMsYUFBSyxnQkFBZ0IsS0FBSyxNQUFNLFdBQVc7QUFDM0MsYUFBSyxhQUFhLEdBQUc7QUFBQSxNQUN2QixPQUFPO0FBQ0wsYUFBSyxvQkFBb0IsS0FBSyxNQUFNLE9BQU87QUFBQSxNQUM3QztBQUVBLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLGVBQWUsS0FBK0IsU0FBdUI7QUFDM0UsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLElBQUksS0FBSztBQUdmLFVBQUksS0FBSyxhQUFhO0FBQ3BCLFlBQUksS0FBSztBQUNULFlBQUksWUFBWSxLQUFLO0FBRXJCLGNBQU0sUUFBUTtBQUNkLFlBQUksTUFBTSxPQUFPLEtBQUs7QUFDdEIsWUFBSSxTQUFTLEdBQUcsR0FBRyxJQUFJLE9BQU8sSUFBSSxLQUFLO0FBQ3ZDLFlBQUksUUFBUTtBQUFBLE1BQ2QsT0FBTztBQUNMLGNBQU0sV0FBVyxJQUFJO0FBQUEsVUFDbkIsSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0o7QUFBQSxVQUNBLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLEtBQUssSUFBSSxHQUFHLENBQUMsSUFBSTtBQUFBLFFBQ25CO0FBQ0EsaUJBQVMsYUFBYSxHQUFHLFNBQVM7QUFDbEMsaUJBQVMsYUFBYSxNQUFNLFNBQVM7QUFDckMsaUJBQVMsYUFBYSxHQUFHLFNBQVM7QUFDbEMsWUFBSSxZQUFZO0FBQ2hCLFlBQUksU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDekI7QUFHQSxZQUFNLFFBQVEsUUFBUSxLQUFLLElBQUksVUFBVSxDQUFHLElBQUk7QUFDaEQsWUFBTSxPQUFPLElBQUk7QUFBQSxRQUNmLEtBQUssT0FBTztBQUFBLFFBQ1osS0FBSyxPQUFPO0FBQUEsUUFDWjtBQUFBLFFBQ0EsS0FBSyxPQUFPO0FBQUEsUUFDWixLQUFLLE9BQU87QUFBQSxRQUNaLEtBQUssSUFBSSxHQUFHLENBQUMsSUFBSTtBQUFBLE1BQ25CO0FBQ0EsV0FBSyxhQUFhLEdBQUcsdUJBQXVCLE1BQU0sUUFBUSxDQUFDLENBQUMsR0FBRztBQUMvRCxXQUFLLGFBQWEsS0FBSyx3QkFBd0I7QUFDL0MsV0FBSyxhQUFhLEdBQUcsdUJBQXVCO0FBQzVDLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUd2QixZQUFNLE1BQU0sSUFBSTtBQUFBLFFBQ2QsSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLFFBQ0osS0FBSyxJQUFJLEdBQUcsQ0FBQyxJQUFJO0FBQUEsUUFDakIsSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLFFBQ0osS0FBSyxJQUFJLEdBQUcsQ0FBQyxJQUFJO0FBQUEsTUFDbkI7QUFDQSxVQUFJLGFBQWEsR0FBRyxrQkFBa0I7QUFDdEMsVUFBSSxhQUFhLEdBQUcsdUJBQXVCO0FBQzNDLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLElBQ3pCO0FBQUEsSUFFUSxvQkFBb0IsS0FBK0IsU0FBdUI7QUFDaEYsWUFBTSxLQUFLLEtBQUssUUFBUTtBQUN4QixZQUFNLEtBQUssS0FBSyxTQUFTO0FBQ3pCLFlBQU0sV0FBbUI7QUFBQSxRQUN2QixFQUFFLE1BQU0sVUFBVSxNQUFNLElBQUksSUFBSSxLQUFLO0FBQUEsUUFDckMsRUFBRSxNQUFNLFVBQVUsTUFBTSxJQUFJLElBQUksS0FBSztBQUFBLFFBQ3JDLEVBQUUsTUFBTSxVQUFVLE1BQU0sSUFBSSxJQUFJLEtBQUs7QUFBQSxNQUN2QztBQUNBLFlBQU0sUUFBUSxLQUFLLElBQUksR0FBSyxLQUFLLElBQUksS0FBSyxPQUFPLEtBQUssTUFBTSxJQUFJLEdBQUc7QUFDbkUsWUFBTSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsSUFBSTtBQUV0QyxlQUFTLFFBQVEsQ0FBQyxNQUFNLFFBQVE7QUFDOUIsY0FBTSxTQUFTLE1BQU07QUFDckIsWUFBSSxLQUFLO0FBQ1QsWUFBSSxVQUFVLEtBQUssU0FBUyxLQUFLLE9BQU8sS0FBSyxLQUFLLFFBQVEsS0FBSyxJQUFJLE1BQU0sSUFBSSxJQUFJLEdBQUc7QUFDcEYsWUFBSSxPQUFPLFNBQVMsSUFBSTtBQUN4QixhQUFLLGVBQWUsS0FBSyxNQUFNLEdBQUcsS0FBSyxPQUFPLE1BQU0sT0FBTyxLQUFLO0FBQ2hFLFlBQUksUUFBUTtBQUFBLE1BQ2QsQ0FBQztBQUVELFdBQUssb0JBQW9CLEtBQUssS0FBSyxNQUFNLE9BQU8sS0FBSyxLQUFLLE9BQU8sR0FBRyxHQUFHLEtBQUssS0FBSztBQUNqRixXQUFLLG9CQUFvQixLQUFLLEtBQUssTUFBTSxPQUFPLEtBQUssS0FBSyxPQUFPLEdBQUcsR0FBRyxLQUFLLEtBQUs7QUFBQSxJQUNuRjtBQUFBLElBRVEsYUFBYSxLQUErQixPQUEwQjtBQUM1RSxVQUFJLE1BQU0sVUFBVSxRQUFTO0FBQzdCLFlBQU0sS0FBSztBQUNYLFlBQU0sS0FBSyxLQUFLO0FBQ2hCLFlBQU0sSUFBSSxLQUFLLFFBQVE7QUFDdkIsWUFBTSxJQUFJLEtBQUssUUFBUTtBQUV2QixlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixZQUFJLEtBQUs7QUFDVCxZQUFJLFVBQVUsSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLENBQUM7QUFDcEMsYUFBSyxhQUFhLEtBQUssSUFBSSxFQUFFO0FBQzdCLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFjLEtBQStCLE9BQTBCO0FBQzdFLFlBQU0sRUFBRSxHQUFHLEVBQUUsSUFBSSxLQUFLO0FBQ3RCLFlBQU0sY0FBYyxDQUFDLEtBQUssY0FBYyxLQUFLLFNBQVM7QUFDdEQsWUFBTSxVQUFVLEtBQUssYUFBYSxLQUFLO0FBRXZDLFlBQU0sVUFBVSxLQUFLLElBQUksS0FBSyxTQUFTLFVBQVUsTUFBTSxHQUFHO0FBQzFELFlBQU0sVUFBVSxjQUFjLEtBQUssVUFBVSxNQUFNO0FBQ25ELFlBQU0sV0FBVyxjQUFjLEtBQUssVUFBVSxLQUFLO0FBQ25ELFlBQU0sS0FBSyxJQUFJLFVBQVU7QUFDekIsWUFBTSxLQUFLLElBQUksVUFBVSxPQUFPLGNBQWMsS0FBSztBQUNuRCxZQUFNLGFBQWEsSUFBSSxZQUFZLE1BQU0sUUFBUSxJQUFJO0FBQ3JELFlBQU0sV0FBVyxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sTUFBTSxVQUFVLENBQUM7QUFHekQsWUFBTSxTQUFTLFVBQVUsT0FBTyxVQUFVLEtBQUs7QUFDL0MsWUFBTSxTQUFTLFVBQVUsT0FBTyxjQUFjLEtBQUs7QUFDbkQsVUFBSSxLQUFLO0FBQ1QsVUFBSSxVQUFVO0FBQ2QsVUFBSSxRQUFRLEdBQUcsS0FBSyxjQUFjLElBQUksSUFBSSxRQUFRLFFBQVEsR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzNFLFVBQUksWUFBWTtBQUNoQixVQUFJLEtBQUs7QUFDVCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxjQUFjO0FBQ2xCLFVBQUksT0FBTztBQUNYLFVBQUksUUFBUTtBQUdaLFVBQUksS0FBSztBQUNULFVBQUksVUFBVSxHQUFHLEtBQUssVUFBVSxHQUFHO0FBQ25DLFVBQUksTUFBTSxZQUFZLFVBQVU7QUFDaEMsVUFBSSxVQUFVLENBQUMsR0FBRyxFQUFFLEtBQUssVUFBVSxJQUFJO0FBQ3ZDLFdBQUssY0FBYyxLQUFLLElBQUksSUFBSSxTQUFTLFNBQVMsRUFBRTtBQUNwRCxZQUFNLGFBQWEsSUFBSSxxQkFBcUIsSUFBSSxJQUFJLElBQUksS0FBSyxPQUFPO0FBQ3BFLGlCQUFXLGFBQWEsR0FBRyx1QkFBdUI7QUFDbEQsaUJBQVcsYUFBYSxHQUFHLHVCQUF1QjtBQUNsRCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxLQUFLO0FBQ1QsVUFBSSxZQUFZLE1BQU0sTUFBTSxXQUFXO0FBQ3ZDLFVBQUksY0FBYyx3QkFBd0IsT0FBTyxNQUFNLFdBQVcsTUFBTSxRQUFRLENBQUMsQ0FBQztBQUNsRixVQUFJLE1BQU0sV0FBVyxNQUFNO0FBQ3pCLFlBQUksY0FBYyx3QkFBd0IsTUFBTSxXQUFXLE1BQU0sUUFBUSxDQUFDLENBQUM7QUFDM0UsWUFBSSxhQUFhLEtBQUssTUFBTTtBQUFBLE1BQzlCO0FBQ0EsVUFBSSxPQUFPO0FBQ1gsVUFBSSxjQUFjO0FBQ2xCLFVBQUksYUFBYTtBQUVqQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxlQUFlO0FBR25CLFVBQUksWUFBWTtBQUNoQixVQUFJLE9BQU8sT0FBTyxjQUFjLE1BQU0sVUFBVSxPQUFPLElBQUksTUFBTSxPQUFPO0FBQ3hFLFVBQUk7QUFBQSxRQUNGLFNBQVMsTUFBTSxLQUFLO0FBQUEsUUFDcEI7QUFBQSxRQUNBLEtBQUssVUFBVTtBQUFBLFFBQ2YsVUFBVTtBQUFBLE1BQ1o7QUFHQSxVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPLE9BQU8sY0FBYyxPQUFPLFVBQVUsT0FBTyxJQUFJLE1BQU0sT0FBTztBQUN6RSxVQUFJO0FBQUEsUUFDRixTQUFTLE1BQU0sYUFBYSxlQUFlLENBQUM7QUFBQSxRQUM1QztBQUFBLFFBQ0EsS0FBSyxVQUFVO0FBQUEsUUFDZixVQUFVO0FBQUEsTUFDWjtBQUdBLFlBQU0sT0FBTyxLQUFLLFVBQVU7QUFDNUIsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sS0FBSyxJQUFJLElBQUk7QUFDeEIsVUFBSSxPQUFPLEtBQUssVUFBVSxJQUFJLElBQUk7QUFDbEMsVUFBSSxPQUFPO0FBR1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksT0FBTyxPQUFPLGNBQWMsSUFBSSxVQUFVLEtBQUssRUFBRSxNQUFNLE9BQU87QUFDbEUsVUFBSSxTQUFTLE9BQU8sR0FBRyxLQUFLLFVBQVUsTUFBTSxVQUFVLEVBQUU7QUFHeEQsVUFBSSxZQUFZO0FBQ2hCLFVBQUksT0FBTyxPQUFPLGNBQWMsS0FBSyxVQUFVLEtBQUssRUFBRSxNQUFNLE9BQU87QUFDbkUsVUFBSTtBQUFBLFFBQ0YsU0FBUyxlQUFlO0FBQUEsUUFDeEI7QUFBQSxRQUNBLEtBQUssVUFBVTtBQUFBLFFBQ2YsVUFBVTtBQUFBLE1BQ1o7QUFDQSxVQUFJLFFBQVE7QUFHWixZQUFNLFNBQVM7QUFBQSxRQUNiLEVBQUUsT0FBTyxLQUFLLEtBQUssRUFBRTtBQUFBLFFBQ3JCLEVBQUUsT0FBTyxLQUFLLEtBQUssRUFBRTtBQUFBLFFBQ3JCLEVBQUUsT0FBTyxJQUFJLEtBQUssRUFBRTtBQUFBLFFBQ3BCLEVBQUUsT0FBTyxJQUFJLEtBQUssRUFBRTtBQUFBLE1BQ3RCO0FBQ0EsVUFBSSxNQUFNLE1BQU07QUFDaEIsWUFBTSxTQUFnRCxDQUFDO0FBQ3ZELGlCQUFXLEtBQUssUUFBUTtBQUN0QixjQUFNLE1BQU0sS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLE1BQU0sRUFBRSxLQUFLLENBQUM7QUFDakQsWUFBSSxNQUFNLEdBQUc7QUFDWCxpQkFBTyxLQUFLLEVBQUUsS0FBSyxFQUFFLEtBQUssT0FBTyxJQUFJLENBQUM7QUFDdEMsaUJBQU8sTUFBTSxFQUFFO0FBQUEsUUFDakI7QUFBQSxNQUNGO0FBQ0EsVUFBSSxPQUFPLFdBQVcsS0FBSyxNQUFNLE1BQU0sR0FBRztBQUN4QyxlQUFPLEtBQUssRUFBRSxLQUFLLEdBQUcsT0FBTyxFQUFFLENBQUM7QUFBQSxNQUNsQztBQUVBLFlBQU0sU0FBUyxPQUFPLFVBQVUsV0FBVztBQUMzQyxZQUFNLFNBQVMsSUFBSSxTQUFTLE1BQU0sV0FBVztBQUM3QyxZQUFNLFlBQVksS0FBSyxXQUFXLGNBQWMsS0FBSyxVQUFVLEtBQUs7QUFDcEUsYUFBTyxRQUFRLENBQUMsSUFBSSxNQUFNO0FBQ3hCLGFBQUs7QUFBQSxVQUNIO0FBQUEsVUFDQSxTQUFTLEtBQUssV0FBVztBQUFBLFVBQ3pCO0FBQUEsVUFDQSxHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSDtBQUFBLFFBQ0Y7QUFBQSxNQUNGLENBQUM7QUFHRCxZQUFNLFVBQVUsTUFBTSxtQkFBbUIsTUFBTSxVQUFVLGVBQWUsTUFBTSxtQkFBbUI7QUFDakcsVUFBSSxTQUFTO0FBQ1gsY0FBTSxPQUFPLEtBQUssSUFBSSxhQUFhLGNBQWMsS0FBSyxLQUFLLEtBQUssV0FBVztBQUMzRSxZQUFJLEtBQUs7QUFDVCxZQUFJLE9BQU8sT0FBTyxjQUFjLE9BQU8sVUFBVSxLQUFLLEVBQUUsTUFBTSxPQUFPO0FBQ3JFLGNBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxRQUFRLElBQUksVUFBVSxNQUFNLEdBQUc7QUFDMUQsY0FBTSxXQUFXLEtBQUssSUFBSSxNQUFNLEtBQUssS0FBSyxJQUFJLFlBQVksT0FBTyxFQUFFLEtBQUssSUFBSSxFQUFFO0FBQzlFLGNBQU0sT0FBTyxjQUFjLEtBQUs7QUFDaEMsYUFBSyxjQUFjLEtBQUssSUFBSSxXQUFXLEtBQUssT0FBTyxPQUFPLEtBQUssVUFBVSxNQUFNLEVBQUU7QUFDakYsWUFBSSxZQUFZO0FBQ2hCLFlBQUksS0FBSztBQUNULFlBQUksWUFBWTtBQUNoQixZQUFJLGNBQWM7QUFDbEIsWUFBSSxPQUFPO0FBRVgsWUFBSSxZQUFZO0FBQ2hCLFlBQUksWUFBWTtBQUNoQixZQUFJLGVBQWU7QUFDbkIsWUFBSSxTQUFTLFNBQVMsR0FBRyxPQUFPLEtBQUssV0FBVyxFQUFFO0FBQ2xELFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBQUEsSUFFUSxvQkFDTixLQUNBLElBQ0EsSUFDQSxPQUNBLFlBQ0EsTUFDTTtBQUNOLFlBQU0sUUFBUSxLQUFLLElBQUksS0FBSyxPQUFPLEdBQUc7QUFDdEMsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBTSxJQUFJLEtBQUssSUFBSTtBQUNuQixZQUFJLEtBQUs7QUFDVCxZQUFJLGNBQWM7QUFDbEIsWUFBSSxhQUFhO0FBQ2pCLFlBQUksZ0JBQWdCO0FBQ3BCLGFBQUssZUFBZSxLQUFLLElBQUksR0FBRyxNQUFNLFVBQVU7QUFDaEQsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGVBQ04sS0FDQSxJQUNBLElBQ0EsTUFDQSxZQUNNO0FBQ04sWUFBTSxNQUFNLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLFVBQVUsQ0FBQztBQUMvQyxVQUFJLEtBQUssT0FBTyxPQUFPO0FBQ3JCLGNBQU0sUUFBUSxLQUFLLE9BQU8sTUFBTSxRQUFRO0FBQ3hDLGNBQU0sUUFBUSxLQUFLLE9BQU8sTUFBTTtBQUNoQyxZQUFJO0FBQUEsVUFDRixLQUFLLE9BQU87QUFBQSxVQUNaLE1BQU07QUFBQSxVQUNOO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBLEtBQUssT0FBTztBQUFBLFVBQ1osS0FBSyxPQUFPO0FBQUEsVUFDWjtBQUFBLFVBQ0E7QUFBQSxRQUNGO0FBQUEsTUFDRixPQUFPO0FBQ0wsY0FBTSxTQUFTLENBQUMsV0FBVyxXQUFXLFdBQVcsU0FBUztBQUMxRCxZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxJQUFJLE9BQU8sTUFBTSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzNDLFlBQUksWUFBWSxPQUFPLEdBQUc7QUFDMUIsWUFBSSxLQUFLO0FBQ1QsWUFBSSxZQUFZO0FBQ2hCLFlBQUksY0FBYztBQUNsQixZQUFJLE9BQU87QUFBQSxNQUNiO0FBQUEsSUFDRjtBQUFBLElBRVEsVUFBVSxLQUErQixPQUEwQjtBQUN6RSxlQUFTLElBQUksR0FBRyxJQUFJLE1BQU0sTUFBTSxRQUFRLEtBQUs7QUFDM0MsY0FBTSxPQUFPLE1BQU0sTUFBTSxDQUFDO0FBQzFCLGNBQU0sU0FBUyxLQUFLLFlBQVksQ0FBQztBQUNqQyxZQUFJLENBQUMsT0FBUTtBQUViLGNBQU0sZUFDSixNQUFNLFVBQVUsYUFDaEIsQ0FBQyxNQUFNLHFCQUNQLE1BQU0sZUFBZSxLQUNyQixDQUFDLEtBQUssWUFDTixDQUFDLEtBQUs7QUFDUixjQUFNLFdBQ0osTUFBTSxVQUFVLGdCQUFnQixNQUFNLFVBQVUsZ0JBQWdCO0FBR2xFLGFBQUssWUFBWSxLQUFLLE1BQU0sUUFBUSxPQUFPLGNBQWMsUUFBUTtBQUdqRSxhQUFLLGNBQWMsS0FBSyxNQUFNLFFBQVEsT0FBTyxRQUFRO0FBR3JELFlBQUksS0FBSyxjQUFjLEtBQUssa0JBQWtCLEdBQUc7QUFDL0MsZ0JBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLGdCQUFnQixJQUFJO0FBQ3BELGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxrQkFBa0IsSUFBSTtBQUNyRCxnQkFBTSxRQUFRLFlBQVksTUFBTSxJQUFJO0FBQ3BDLGdCQUFNLFFBQ0osU0FBUyxJQUNMLE9BQU8sT0FBTyxZQUFZLE1BQU0sSUFDaEMsT0FBTyxPQUFPO0FBQ3BCLGdCQUFNLFVBQ0osU0FBUyxLQUNKLElBQUksYUFBYSxNQUFNLEtBQUssSUFDN0IsRUFBRSxJQUFJLFNBQVM7QUFDckIsZUFBSztBQUFBLFlBQ0g7QUFBQSxZQUNBO0FBQUEsWUFDQSxLQUFLO0FBQUEsWUFDTCxLQUFLLHFCQUFxQixLQUFLLFVBQVU7QUFBQSxZQUN6QztBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsVUFDRjtBQUFBLFFBQ0YsV0FBVyxLQUFLLFdBQVcsTUFBTTtBQUMvQixnQkFBTSxJQUFJLGFBQWEsS0FBSyxRQUFRO0FBQ3BDLGdCQUFNLFFBQVEsS0FBSyxVQUFVLGNBQWM7QUFDM0MsZ0JBQU0sUUFBUSxLQUFLLFVBQ2YsRUFBRSxJQUFJLFdBQVcsUUFBUSxVQUFVLElBQ25DLEVBQUUsSUFBSSxXQUFXLFFBQVEsVUFBVTtBQUN2QyxlQUFLO0FBQUEsWUFDSDtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxZQUNBLE9BQU8sT0FBTztBQUFBLGFBQ2IsSUFBSSxLQUFLO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsWUFDTixLQUNBLE1BQ0EsUUFDQSxPQUNBLGNBQ0EsVUFDTTtBQUNOLFlBQU0sRUFBRSxNQUFNLE1BQU0sTUFBTSxNQUFNLFFBQVEsVUFBVSxRQUFRLElBQUk7QUFDOUQsWUFBTSxLQUFLLE9BQU8sT0FBTztBQUN6QixZQUFNLEtBQUssT0FBTyxPQUFPO0FBQ3pCLFlBQU0sT0FBTyxXQUFXLElBQUksWUFBWSxLQUFLLFFBQVE7QUFFckQsVUFBSSxLQUFLO0FBQ1QsVUFBSSxLQUFLLFdBQVcsTUFBTTtBQUN4QixZQUFJLGNBQWMsSUFBSSxLQUFLLFdBQVc7QUFBQSxNQUN4QztBQUdBLFVBQUksT0FBTyxNQUFNO0FBQ2YsY0FBTSxRQUFRLE1BQU0sS0FBSyxJQUFJLE1BQU0sVUFBVSxHQUFHLElBQUk7QUFDcEQsWUFBSSxLQUFLO0FBQ1QsYUFBSyxjQUFjLEtBQUssS0FBSyxHQUFHLEtBQUssR0FBRyxPQUFPLEdBQUcsT0FBTyxHQUFHLEVBQUU7QUFDOUQsY0FBTSxZQUFZLFdBQ2QsT0FBTyxRQUFRLFFBQ2QsT0FBTyxRQUFRLFFBQVE7QUFDNUIsWUFBSSxjQUFjLFdBQ2QsdUJBQXVCLFVBQVUsUUFBUSxDQUFDLENBQUMsTUFDM0Msc0JBQXNCLFVBQVUsUUFBUSxDQUFDLENBQUM7QUFDOUMsWUFBSSxZQUFZLFdBQVcsSUFBSTtBQUMvQixZQUFJLGNBQWMsdUJBQXVCLE9BQU8sTUFBTSxRQUFRLENBQUMsQ0FBQztBQUNoRSxZQUFJLGFBQWEsS0FBSztBQUN0QixZQUFJLE9BQU87QUFDWCxZQUFJLFFBQVE7QUFBQSxNQUNkO0FBR0EsV0FBSyxjQUFjLEtBQUssSUFBSSxJQUFJLE1BQU0sTUFBTSxFQUFFO0FBQzlDLFlBQU0sU0FBUyxJQUFJLHFCQUFxQixJQUFJLElBQUksSUFBSSxLQUFLLElBQUk7QUFDN0QsVUFBSSxVQUFVO0FBQ1osZUFBTyxhQUFhLEdBQUcsd0JBQXdCO0FBQy9DLGVBQU8sYUFBYSxHQUFHLHdCQUF3QjtBQUFBLE1BQ2pELFdBQVcsT0FBTyxNQUFNO0FBQ3RCLGNBQU0sS0FBSyxLQUFLLE1BQU0sSUFBSSxJQUFJLElBQUk7QUFDbEMsY0FBTSxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSTtBQUNwQyxjQUFNLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxJQUFJO0FBQ3BDLGVBQU8sYUFBYSxHQUFHLFFBQVEsRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE1BQU0sT0FBTyxPQUFPLE1BQU0sUUFBUSxDQUFDLENBQUMsR0FBRztBQUN0RixlQUFPLGFBQWEsR0FBRyxXQUFXLEtBQUssTUFBTSxLQUFLLElBQUksSUFBSSxDQUFDLEtBQUssS0FBSyxNQUFNLEtBQUssSUFBSSxJQUFJLENBQUMsTUFBTSxNQUFNLE9BQU8sTUFBTSxRQUFRLENBQUMsQ0FBQyxHQUFHO0FBQUEsTUFDakksT0FBTztBQUNMLGVBQU8sYUFBYSxHQUFHLHVCQUF1QjtBQUM5QyxlQUFPLGFBQWEsR0FBRyxzQkFBc0I7QUFBQSxNQUMvQztBQUNBLFVBQUksWUFBWTtBQUNoQixVQUFJLEtBQUs7QUFHVCxVQUFJLEtBQUs7QUFDVCxXQUFLLGNBQWMsS0FBSyxJQUFJLElBQUksTUFBTSxNQUFNLEVBQUU7QUFDOUMsVUFBSSxLQUFLO0FBQ1QsVUFBSSxZQUFZO0FBQ2hCLFlBQU0sVUFBVSxPQUFPLFdBQVc7QUFDbEMsVUFBSSxXQUFXLGlCQUFpQjtBQUM5QixZQUFJLFNBQVMsSUFBSSxLQUFLLFVBQVUsTUFBTSxLQUFLLElBQUksR0FBRyxPQUFPLFdBQVcsT0FBTyxDQUFDO0FBQUEsTUFDOUUsV0FBVyxXQUFXLFlBQVk7QUFDaEMsWUFBSSxTQUFTLElBQUksS0FBSyxVQUFVLE1BQU0sT0FBTyxRQUFRO0FBQUEsTUFDdkQsT0FBTztBQUNMLFlBQUksU0FBUyxLQUFLLFVBQVUsSUFBSSxPQUFPLFVBQVUsSUFBSTtBQUFBLE1BQ3ZEO0FBRUEsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLFdBQVcsaUJBQWlCO0FBQzlCLFlBQUksT0FBTyxLQUFLLEdBQUcsS0FBSyxXQUFXLEdBQUc7QUFDdEMsWUFBSSxPQUFPLEtBQUssT0FBTyxHQUFHLEtBQUssV0FBVyxHQUFHO0FBQzdDLFlBQUksVUFBVSxHQUFHO0FBQ2YsZ0JBQU0sVUFBVSxLQUFLLE9BQU8sVUFBVTtBQUN0QyxjQUFJLE9BQU8sS0FBSyxHQUFHLE9BQU87QUFDMUIsY0FBSSxPQUFPLEtBQUssT0FBTyxHQUFHLE9BQU87QUFBQSxRQUNuQztBQUFBLE1BQ0YsV0FBVyxXQUFXLFlBQVk7QUFDaEMsWUFBSSxPQUFPLEtBQUssR0FBRyxLQUFLLFdBQVcsR0FBRztBQUN0QyxZQUFJLE9BQU8sS0FBSyxPQUFPLEdBQUcsS0FBSyxXQUFXLEdBQUc7QUFBQSxNQUMvQyxPQUFPO0FBQ0wsWUFBSSxPQUFPLEtBQUssV0FBVyxLQUFLLEtBQUssQ0FBQztBQUN0QyxZQUFJLE9BQU8sS0FBSyxXQUFXLEtBQUssS0FBSyxPQUFPLENBQUM7QUFBQSxNQUMvQztBQUNBLFVBQUksT0FBTztBQUNYLFVBQUksUUFBUTtBQUdaLFdBQUssY0FBYyxLQUFLLElBQUksSUFBSSxNQUFNLE1BQU0sRUFBRTtBQUM5QyxVQUFJLFlBQVksTUFBTSxPQUFPO0FBQzdCLFVBQUksY0FDRixPQUFPLE9BQ0gsUUFBUSxLQUFLLE1BQU0sTUFBTSxLQUFLLElBQUksQ0FBQyxLQUFLLEtBQUssTUFBTSxNQUFNLEtBQUssSUFBSSxDQUFDLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxJQUFJLENBQUMsTUFBTSxPQUFPLE9BQU8sTUFBTSxRQUFRLENBQUMsQ0FBQyxNQUN0STtBQUNOLFVBQUksT0FBTztBQUdYLFVBQUksS0FBSyxXQUFXLFNBQVMsZ0JBQWdCLE1BQU0sZ0JBQWdCLElBQUk7QUFDckUsY0FBTSxTQUFTO0FBQ2YsY0FBTSxPQUFPLE9BQU8sU0FBUztBQUM3QixjQUFNLFdBQ0osTUFBTSxnQkFBZ0IsSUFDbEIsS0FBSyxJQUFJLE1BQU0sSUFBSSxNQUFNLFlBQVksSUFDckMsT0FBTyxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksTUFBTSxVQUFVLEdBQUc7QUFDN0QsWUFBSSxLQUFLO0FBQ1QsWUFBSSxlQUFlLFlBQVksS0FBSyxRQUFRO0FBQzVDLGFBQUssY0FBYyxLQUFLLEtBQUssUUFBUSxLQUFLLE9BQU8sR0FBRyxPQUFPLFVBQVUsS0FBSyxDQUFDO0FBQzNFLFlBQUksWUFBWTtBQUNoQixZQUFJLEtBQUs7QUFDVCxZQUFJLFFBQVE7QUFBQSxNQUNkO0FBR0EsWUFBTSxXQUFXO0FBQ2pCLFlBQU0sV0FBVztBQUNqQixZQUFNLFdBQVcsV0FBVyxlQUFlLFdBQVc7QUFDdEQsWUFBTSxXQUFXLFdBQVcsZUFBZSxPQUFPO0FBRWxELFVBQUksS0FBSyxTQUFTO0FBQ2hCLGFBQUssaUJBQWlCLEtBQUssTUFBTSxPQUFPLFVBQVUsVUFBVSxVQUFVLFVBQVUsU0FBUyxjQUFjLFFBQVE7QUFBQSxNQUNqSCxXQUFXLFdBQVcsaUJBQWlCO0FBQ3JDLGFBQUs7QUFBQSxVQUNIO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxRQUNGO0FBQUEsTUFDRixPQUFPO0FBQ0wsYUFBSyxjQUFjLEtBQUssTUFBTSxPQUFPLFVBQVUsVUFBVSxVQUFVLFVBQVUsU0FBUyxjQUFjLFFBQVE7QUFBQSxNQUM5RztBQUVBLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLHdCQUNOLEtBQ0EsTUFDQSxPQUNBLElBQ0EsSUFDQSxNQUNBLE1BQ0EsT0FDQSxTQUNBLFNBQ0EsY0FDQSxVQUNNO0FBQ04sWUFBTSxLQUFLLEtBQUssT0FBTztBQUN2QixZQUFNLGVBQWUsUUFBUTtBQUM3QixZQUFNLFVBQVUsT0FBTyxPQUFPLFFBQVE7QUFHdEMsWUFBTSxTQUFTLGVBQWUsSUFBSSxVQUFVLElBQUk7QUFDaEQsWUFBTSxNQUFNLEtBQUssU0FBUztBQUMxQixXQUFLLG9CQUFvQixLQUFLLE1BQU0sT0FBTyxJQUFJLEtBQUssU0FBUyxjQUFjLFFBQVE7QUFHbkYsWUFBTSxXQUFXLE1BQU07QUFDdkIsWUFBTSxjQUFjLEtBQUssSUFBSSxJQUFJLEtBQUssUUFBUSxRQUFRO0FBQ3RELFlBQU0sUUFBUSxXQUFXLGNBQWM7QUFDdkMsWUFBTSxTQUFTLFdBQVcsY0FBYztBQUV4QyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxlQUFlO0FBQ25CLFVBQUksWUFBWSxlQUFlLFlBQVk7QUFDM0MsVUFBSSxPQUFPLE9BQU8sZUFBZSxPQUFPLFVBQVUsT0FBTyxFQUFFLE1BQU0sT0FBTztBQUN4RSxVQUFJLFNBQVMsS0FBSyxNQUFNLElBQUksT0FBTyxPQUFPLEVBQUU7QUFHNUMsWUFBTSxhQUFhLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxLQUFLLFlBQVksQ0FBQztBQUM1RCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPLE9BQU8sZUFBZSxPQUFPLFVBQVUsT0FBTyxFQUFFLE1BQU0sT0FBTztBQUN4RSxVQUFJLFNBQVMsV0FBVyxlQUFlLEdBQUcsSUFBSSxRQUFRLE9BQU8sRUFBRTtBQUcvRCxVQUFJLFVBQVUsR0FBRztBQUNmLGNBQU0sZ0JBQWdCLEtBQUssT0FBTyxVQUFVO0FBQzVDLGNBQU0sZ0JBQ0gsTUFBTSxVQUFVLGNBQWMsTUFBTSxVQUFVLGlCQUMvQyxDQUFDLEtBQUssWUFDTixDQUFDLEtBQUssU0FDTixDQUFDLE1BQU0sVUFBVSxhQUNqQixLQUFLLE1BQU0sV0FBVyxLQUN0QixLQUFLLFNBQVMsQ0FBQyxLQUFLO0FBRXRCLFlBQUk7QUFDSixZQUFJO0FBQ0osWUFBSTtBQUNKLFlBQUksY0FBYztBQUNoQixnQkFBTSxLQUFLLGFBQWEsS0FBSyxLQUFLO0FBQ2xDLGtCQUFRLEdBQUcsYUFBYSxZQUFZO0FBQ3BDLGVBQUssV0FBVyxZQUFZO0FBQzVCLG1CQUFTLFdBQVcsWUFBWTtBQUFBLFFBQ2xDLE9BQU87QUFDTCxnQkFBTSxRQUFRLEtBQUssa0JBQWtCLE1BQU0sUUFBUTtBQUNuRCxrQkFBUSxNQUFNO0FBQ2QsZUFBSyxNQUFNO0FBQ1gsbUJBQVMsTUFBTTtBQUFBLFFBQ2pCO0FBRUEsY0FBTSxjQUFjLFVBQVUsTUFBTTtBQUNwQyxZQUFJLE9BQU8sT0FBTyxXQUFXLE1BQU0sT0FBTztBQUMxQyxjQUFNLFNBQVMsS0FBSyxJQUFJLE9BQU8sSUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLEtBQUssSUFBSSxZQUFZLEtBQUssRUFBRSxLQUFLLElBQUksRUFBRSxDQUFDO0FBQzdGLGNBQU0sU0FBUyxVQUFVLEtBQUs7QUFDOUIsY0FBTSxTQUFTLEtBQUssU0FBUztBQUM3QixjQUFNLFNBQVMsZ0JBQWdCLFNBQVM7QUFFeEMsYUFBSyxjQUFjLEtBQUssUUFBUSxRQUFRLFFBQVEsUUFBUSxDQUFDO0FBQ3pELFlBQUksWUFBWTtBQUNoQixZQUFJLEtBQUs7QUFDVCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxjQUFjO0FBQ2xCLFlBQUksT0FBTztBQUVYLFlBQUksWUFBWTtBQUNoQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxlQUFlO0FBQ25CLFlBQUksU0FBUyxPQUFPLElBQUksZ0JBQWdCLEtBQUssU0FBUyxDQUFDO0FBQUEsTUFDekQ7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUNOLEtBQ0EsTUFDQSxPQUNBLElBQ0EsSUFDQSxJQUNBLElBQ0EsU0FDQSxjQUNBLFVBQ007QUFDTixZQUFNLE9BQU87QUFDYixZQUFNLE1BQU0sS0FBSyxPQUFPO0FBQ3hCLFlBQU0sTUFBTSxLQUFLLEtBQUs7QUFDdEIsV0FBSyxvQkFBb0IsS0FBSyxNQUFNLE9BQU8sS0FBSyxLQUFLLFNBQVMsY0FBYyxRQUFRO0FBRXBGLFlBQU0sV0FBVyxNQUFNLFVBQVU7QUFDakMsWUFBTSxZQUFZLEtBQUssS0FBSztBQUM1QixZQUFNLFFBQVEsS0FBSyxJQUFJLElBQUksWUFBWSxRQUFRO0FBQy9DLFlBQU0sY0FBYyxLQUFLO0FBR3pCLFVBQUksWUFBWTtBQUNoQixVQUFJLGVBQWU7QUFDbkIsVUFBSSxZQUFZLGVBQWUsWUFBWTtBQUMzQyxVQUFJLE9BQU8sT0FBTyxjQUFjLE9BQU8sRUFBRSxNQUFNLE9BQU87QUFDdEQsVUFBSSxTQUFTLEtBQUssTUFBTSxVQUFVLEtBQUssS0FBSyxNQUFNLEtBQUs7QUFHdkQsWUFBTSxRQUFRLEtBQUssS0FBSztBQUN4QixZQUFNLFFBQVEsS0FBSyxrQkFBa0IsTUFBTSxRQUFRO0FBQ25ELFlBQU0sY0FBYyxjQUFjLE1BQU07QUFDeEMsVUFBSSxPQUFPLE9BQU8sV0FBVyxNQUFNLE9BQU87QUFDMUMsWUFBTSxTQUFTLEtBQUssSUFBSSxRQUFRLE1BQU0sS0FBSyxLQUFLLElBQUksWUFBWSxNQUFNLEtBQUssRUFBRSxLQUFLLElBQUksQ0FBQztBQUN2RixZQUFNLFNBQVMsY0FBYyxLQUFLO0FBQ2xDLFlBQU0sU0FBUyxZQUFZO0FBQzNCLFlBQU0sU0FBUyxRQUFRLFNBQVM7QUFFaEMsV0FBSyxjQUFjLEtBQUssUUFBUSxRQUFRLFFBQVEsUUFBUSxDQUFDO0FBQ3pELFVBQUksWUFBWSxNQUFNO0FBQ3RCLFVBQUksS0FBSztBQUNULFVBQUksWUFBWTtBQUNoQixVQUFJLGNBQWMsTUFBTTtBQUN4QixVQUFJLE9BQU87QUFFWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxNQUFNLE9BQU8sU0FBUyxTQUFTLEtBQUssU0FBUyxTQUFTLE1BQU0sS0FBSyxTQUFTLENBQUM7QUFHeEYsWUFBTSxXQUFXLEtBQUssSUFBSSxJQUFJLFNBQVMsV0FBVyxDQUFDO0FBQ25ELFlBQU0sYUFBYSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sS0FBSyxZQUFZLENBQUM7QUFDNUQsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWTtBQUNoQixVQUFJLE9BQU8sT0FBTyxjQUFjLEtBQUssSUFBSSxNQUFNLE9BQU87QUFDdEQsVUFBSSxTQUFTLEdBQUcsV0FBVyxlQUFlLENBQUMsSUFBSSxVQUFVLFFBQVEsS0FBSyxRQUFRO0FBQUEsSUFDaEY7QUFBQSxJQUVRLGlCQUNOLEtBQ0EsTUFDQSxPQUNBLElBQ0EsSUFDQSxJQUNBLElBQ0EsU0FDQSxjQUNBLFVBQ007QUFDTixZQUFNLFVBQVUsS0FBSyxNQUFNLEtBQUs7QUFDaEMsWUFBTSxPQUFPLFVBQVUsSUFBSTtBQUMzQixZQUFNLGNBQWMsS0FBSztBQUN6QixZQUFNLE1BQU0sS0FBSyxPQUFPO0FBQ3hCLFlBQU0sTUFBTSxLQUFLLGNBQWM7QUFFL0IsV0FBSyxvQkFBb0IsS0FBSyxNQUFNLE9BQU8sS0FBSyxLQUFLLFNBQVMsY0FBYyxRQUFRO0FBRXBGLFlBQU0sV0FBVyxNQUFNLFVBQVU7QUFDakMsWUFBTSxZQUFZLEtBQUssS0FBSztBQUM1QixZQUFNLFFBQVEsS0FBSyxJQUFJLElBQUksWUFBWSxRQUFRO0FBRy9DLFlBQU0sUUFBUSxLQUFLLGNBQWM7QUFDakMsWUFBTSxRQUFRLEtBQUssa0JBQWtCLE1BQU0sUUFBUTtBQUNuRCxVQUFJLE9BQU8sT0FBTyxVQUFVLEtBQUssSUFBSSxNQUFNLE9BQU87QUFDbEQsWUFBTSxTQUFTLEtBQUssSUFBSSxRQUFRLE1BQU0sS0FBSyxLQUFLLElBQUksWUFBWSxNQUFNLEtBQUssRUFBRSxLQUFLLElBQUksRUFBRTtBQUN4RixZQUFNLFNBQVMsVUFBVSxLQUFLO0FBQzlCLFlBQU0sU0FBUyxZQUFZO0FBQzNCLFlBQU0sU0FBUyxRQUFRLFNBQVM7QUFFaEMsV0FBSyxjQUFjLEtBQUssUUFBUSxRQUFRLFFBQVEsUUFBUSxDQUFDO0FBQ3pELFVBQUksWUFBWSxNQUFNO0FBQ3RCLFVBQUksS0FBSztBQUNULFVBQUksWUFBWTtBQUNoQixVQUFJLGNBQWMsTUFBTTtBQUN4QixVQUFJLE9BQU87QUFFWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZUFBZTtBQUNuQixVQUFJLFNBQVMsTUFBTSxPQUFPLFNBQVMsU0FBUyxLQUFLLFNBQVMsU0FBUyxNQUFNLEtBQUssU0FBUyxDQUFDO0FBRXhGLFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPLE9BQU8sVUFBVSxPQUFPLEVBQUUsTUFBTSxPQUFPO0FBQ2xELFVBQUksU0FBUyxPQUFPLFVBQVUsUUFBUSxLQUFLLEtBQUssSUFBSSxJQUFJLFNBQVMsV0FBVyxDQUFDLENBQUM7QUFHOUUsWUFBTSxRQUFRLEtBQUssY0FBYztBQUNqQyxZQUFNLGFBQWEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLEtBQUssWUFBWSxDQUFDO0FBQzVELFVBQUksWUFBWTtBQUNoQixVQUFJLE9BQU8sT0FBTyxVQUFVLEtBQUssRUFBRSxNQUFNLE9BQU87QUFDaEQsVUFBSSxTQUFTLEdBQUcsV0FBVyxlQUFlLENBQUMsSUFBSSxVQUFVLFFBQVEsS0FBSyxLQUFLO0FBRzNFLFlBQU0sV0FDSixLQUFLLE1BQU0sV0FBVyxNQUFNLEtBQUssVUFBVSxNQUFNLFVBQVUsZ0JBQ3ZELGFBQWEsS0FBSyxLQUFLLElBQ3ZCO0FBQ04sWUFBTSxVQUFVLEtBQUssV0FDakIsc0JBQ0EsV0FDRSxTQUFTLGNBQ1Q7QUFDTixZQUFNLFFBQVEsS0FBSyxNQUFNLFVBQVUsS0FBSztBQUN4QyxZQUFNLFFBQVEsVUFBVSxLQUFLO0FBQzdCLFlBQU0sUUFBUSxLQUFLLE9BQU87QUFFMUIsV0FBSyxjQUFjLEtBQUssS0FBSyxNQUFNLFFBQVEsUUFBUSxLQUFLLE9BQU8sT0FBTyxDQUFDO0FBQ3ZFLFVBQUksWUFBWSxXQUFXLDJCQUEyQjtBQUN0RCxVQUFJLEtBQUs7QUFDVCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxjQUFjLFdBQVcsOEJBQThCO0FBQzNELFVBQUksT0FBTztBQUVYLFVBQUksWUFBWTtBQUNoQixVQUFJLGVBQWU7QUFDbkIsVUFBSSxZQUFZLEtBQUssV0FBVyxZQUFZLFdBQVcsWUFBWTtBQUNuRSxVQUFJLE9BQU8sT0FBTyxVQUFVLE9BQU8sSUFBSSxNQUFNLE9BQU87QUFDcEQsVUFBSSxTQUFTLFNBQVMsS0FBSyxLQUFLLEtBQUssUUFBUSxLQUFLLFFBQVEsRUFBRTtBQUFBLElBQzlEO0FBQUEsSUFFUSxvQkFDTixLQUNBLE1BQ0EsT0FDQSxLQUNBLEtBQ0EsU0FDQSxjQUNBLFVBQ007QUFDTixVQUFJLEtBQUs7QUFDVCxVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksS0FBSyxLQUFLLFNBQVMsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN6QyxVQUFJLFVBQVU7QUFDZCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxLQUFLO0FBQ1QsVUFBSSxLQUFLO0FBRVQsVUFBSSxLQUFLLGdCQUFnQixLQUFLLEtBQUssT0FBTyxhQUFhO0FBQ3JELGNBQU0sTUFBTSxLQUFLLE9BQU87QUFDeEIsY0FBTSxNQUFNLEtBQUssTUFBTSxJQUFJLFFBQVEsSUFBSTtBQUN2QyxZQUFJO0FBQUEsVUFDRjtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQSxJQUFJLFFBQVEsTUFBTTtBQUFBLFVBQ2xCLElBQUksU0FBUyxNQUFNO0FBQUEsVUFDbkIsTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFVBQ1YsVUFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLFdBQVcsS0FBSyxPQUFPLFNBQVM7QUFDOUIsY0FBTSxRQUFRLEtBQUssT0FBTyxRQUFRLFFBQVE7QUFDMUMsY0FBTSxRQUFRLEtBQUssT0FBTyxRQUFRO0FBQ2xDLGNBQU0sTUFBTTtBQUNaLFlBQUk7QUFBQSxVQUNGLEtBQUssT0FBTztBQUFBLFVBQ1osS0FBSyxjQUFjLFFBQVE7QUFBQSxVQUMzQjtBQUFBLFVBQ0EsUUFBUSxNQUFNO0FBQUEsVUFDZCxRQUFRLE1BQU07QUFBQSxVQUNkLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLFVBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUNBLFVBQUksUUFBUTtBQUVaLFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxLQUFLLEtBQUssU0FBUyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3pDLFVBQUksWUFBWSxnQkFBZ0IsV0FBVyxJQUFJO0FBQy9DLFVBQUksY0FBYyxnQkFBZ0IsV0FBVyxZQUFZO0FBQ3pELFVBQUksT0FBTztBQUdYLFVBQUksTUFBTSxlQUFlLEtBQUssT0FBTztBQUNuQyxjQUFNLEtBQUssTUFBTSxVQUFVO0FBQzNCLGNBQU0sS0FBSyxNQUFNLFVBQVU7QUFDM0IsY0FBTSxLQUFLLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLElBQUksQ0FBQztBQUNqRCxZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxJQUFJLElBQUksR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNsQyxZQUFJLFlBQVk7QUFDaEIsWUFBSSxLQUFLO0FBQ1QsWUFBSSxZQUFZO0FBQ2hCLFlBQUksY0FBYztBQUNsQixZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxPQUFPLE9BQU8sS0FBSyxJQUFJLEtBQUssRUFBRSxDQUFDLE1BQU0sT0FBTztBQUNoRCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxlQUFlO0FBQ25CLFlBQUksU0FBUyxLQUFLLElBQUksS0FBSyxHQUFHO0FBQUEsTUFDaEM7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFDTixNQUNBLFVBQytDO0FBQy9DLFVBQUksS0FBSyxPQUFPO0FBQ2QsZUFBTyxFQUFFLE9BQU8sT0FBTyxJQUFJLFdBQVcsUUFBUSxVQUFVO0FBQUEsTUFDMUQ7QUFDQSxVQUFJLEtBQUssVUFBVTtBQUNqQixlQUFPLEVBQUUsT0FBTyxRQUFRLElBQUksV0FBVyxRQUFRLFVBQVU7QUFBQSxNQUMzRDtBQUNBLFVBQUksVUFBVTtBQUNaLGVBQU8sRUFBRSxPQUFPLE9BQU8sSUFBSSxXQUFXLFFBQVEsVUFBVTtBQUFBLE1BQzFEO0FBQ0EsVUFBSSxLQUFLLFNBQVM7QUFDaEIsZUFBTyxFQUFFLE9BQU8sVUFBVSxJQUFJLFdBQVcsUUFBUSxVQUFVO0FBQUEsTUFDN0Q7QUFDQSxVQUFJLEtBQUssUUFBUTtBQUNmLGVBQU8sRUFBRSxPQUFPLFFBQVEsSUFBSSxXQUFXLFFBQVEsVUFBVTtBQUFBLE1BQzNEO0FBQ0EsYUFBTyxFQUFFLE9BQU8sU0FBUyxJQUFJLFdBQVcsUUFBUSxVQUFVO0FBQUEsSUFDNUQ7QUFBQSxJQUVRLHFCQUFxQixNQUE4QztBQUN6RSxVQUFJLEtBQUssU0FBUyxNQUFNLEtBQUssS0FBSyxTQUFTLE1BQU0sR0FBRztBQUNsRCxlQUFPLEVBQUUsSUFBSSwyQkFBMkIsUUFBUSxVQUFVO0FBQUEsTUFDNUQ7QUFDQSxVQUFJLEtBQUssU0FBUyxPQUFPLEtBQUssS0FBSyxTQUFTLE1BQU0sS0FBSyxLQUFLLFNBQVMsS0FBSyxHQUFHO0FBQzNFLGVBQU8sRUFBRSxJQUFJLDRCQUE0QixRQUFRLFVBQVU7QUFBQSxNQUM3RDtBQUNBLGFBQU8sRUFBRSxJQUFJLDBCQUEwQixRQUFRLFVBQVU7QUFBQSxJQUMzRDtBQUFBLElBRVEsY0FDTixLQUNBLFFBQ0EsT0FDQSxPQUNBLE9BQ0EsUUFBUSxHQUNSLFVBQVUsR0FDSjtBQUNOLFVBQUksU0FBUyxLQUFNO0FBQ25CLFlBQU0sVUFBVSxLQUFLLGFBQWEsS0FBSztBQUN2QyxVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQWMsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsS0FBSyxDQUFDO0FBQ2hELFVBQUksT0FBTyxPQUFPLFVBQVUsS0FBSyxFQUFFLE1BQU0sT0FBTztBQUNoRCxZQUFNLEtBQUssS0FBSyxLQUFLLElBQUksWUFBWSxLQUFLLEVBQUUsS0FBSyxJQUFJO0FBQ3JELFlBQU0sS0FBSztBQUNYLFlBQU0sT0FBTyxPQUFPO0FBQ3BCLFlBQU0sT0FBTyxPQUFPLE9BQU8sT0FBTyxPQUFPLE1BQU0sSUFBSTtBQUNuRCxZQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssTUFBTSxHQUFHLEtBQUssSUFBSSxLQUFLLFFBQVEsS0FBSyxNQUFNLEdBQUcsSUFBSSxDQUFDO0FBQzNFLFlBQU0sS0FBSyxLQUFLLElBQUksS0FBSyxNQUFNLEdBQUcsS0FBSyxJQUFJLEtBQUssU0FBUyxLQUFLLE1BQU0sR0FBRyxJQUFJLENBQUM7QUFFNUUsVUFBSSxVQUFVLElBQUksRUFBRTtBQUNwQixVQUFJLE1BQU0sT0FBTyxLQUFLO0FBRXRCLFdBQUssY0FBYyxLQUFLLENBQUMsS0FBSyxLQUFLLENBQUMsS0FBSyxLQUFLLElBQUksSUFBSSxFQUFFO0FBQ3hELFVBQUksWUFBWSxNQUFNO0FBQ3RCLFVBQUksS0FBSztBQUNULFVBQUksWUFBWTtBQUNoQixVQUFJLGNBQWMsTUFBTTtBQUN4QixVQUFJLE9BQU87QUFFWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZUFBZTtBQUNuQixVQUFJLFNBQVMsT0FBTyxHQUFHLEdBQUc7QUFDMUIsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsY0FDTixLQUNBLE1BQ0EsUUFDQSxPQUNBLFVBQ007QUFDTixVQUFJLEtBQUssTUFBTSxXQUFXLEVBQUc7QUFFN0IsWUFBTSxFQUFFLE9BQU8sT0FBTyxhQUFhLFFBQVEsSUFBSTtBQUUvQyxVQUFJLEtBQUssU0FBUztBQUVoQixjQUFNLFVBQVUsT0FBTyxPQUFPLE9BQU8sT0FBTztBQUM1QyxjQUFNLFNBQVMsT0FBTyxPQUFPLE9BQU8sT0FBTztBQUMzQyxhQUFLLGlCQUFpQjtBQUFBLFVBQ3BCLEdBQUcsVUFBVSxPQUFPO0FBQUEsVUFDcEIsR0FBRztBQUFBLFVBQ0gsR0FBRyxPQUFPLE9BQU8sT0FBTztBQUFBLFVBQ3hCLEdBQUcsT0FBTztBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBRUEsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLE1BQU0sUUFBUSxLQUFLO0FBQzFDLGNBQU0sZUFBZSxNQUFNLGFBQWE7QUFBQSxVQUN0QyxDQUFDLE1BQU0sRUFBRSxjQUFjLEtBQUssU0FBUyxFQUFFLGNBQWMsS0FBSyxFQUFFLFdBQVc7QUFBQSxRQUN6RTtBQUNBLFlBQUksYUFBYztBQUVsQixjQUFNLFNBQVMsSUFBSTtBQUNuQixjQUFNLEtBQUssT0FBTyxTQUFTLFNBQVM7QUFDcEMsY0FBTSxLQUFLLE9BQU8sU0FBUyxLQUFLLElBQUksTUFBTSxLQUFLLEtBQUssVUFBVSxJQUFJO0FBQ2xFLGNBQU0sTUFBTSxVQUFVLEtBQUssVUFBVSxRQUFRO0FBQzdDLGNBQU0sV0FBVyxLQUFLLGFBQWEsQ0FBQyxLQUFLO0FBQ3pDLGNBQU0sWUFBWSxXQUFXLElBQUksSUFBSSxLQUFLLElBQUksV0FBVyxLQUFLLEVBQUUsSUFBSSxRQUFRO0FBQzVFLGNBQU0sV0FBVyxXQUFXLElBQUksQ0FBQyxLQUFLLElBQUksV0FBVyxLQUFLLEVBQUUsSUFBSSxNQUFNO0FBRXRFLFlBQUksS0FBSztBQUNULFlBQUksS0FBSyxXQUFXLE1BQU07QUFDeEIsY0FBSSxjQUFjLElBQUksS0FBSyxXQUFXO0FBQUEsUUFDeEM7QUFDQSxZQUFJLFVBQVUsSUFBSSxLQUFLLFFBQVE7QUFDL0IsWUFBSSxPQUFPLEdBQUc7QUFDZCxZQUFJLGNBQWMsR0FBRztBQUNuQixjQUFJLE1BQU0sV0FBVyxTQUFTO0FBQUEsUUFDaEM7QUFFQSxjQUFNLE9BQU8sS0FBSyxTQUFTLENBQUM7QUFDNUIsYUFBSyxlQUFlLEtBQUssS0FBSyxNQUFNLENBQUMsR0FBRyxNQUFNLE9BQU8sT0FBTyxRQUFRO0FBQ3BFLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFHQSxVQUNFLENBQUMsS0FBSyxXQUNOLE9BQU8sV0FBVyxvQkFDakIsTUFBTSxVQUFVLGNBQWMsTUFBTSxVQUFVLGlCQUMvQyxDQUFDLEtBQUssWUFDTixDQUFDLEtBQUssU0FDTixDQUFDLE1BQU0sVUFBVSxhQUNqQixLQUFLLE1BQU0sV0FBVyxLQUN0QixLQUFLLFNBQVMsQ0FBQyxLQUFLLE1BQ3BCO0FBQ0EsY0FBTSxRQUFRLGNBQWMsS0FBSyxTQUFTLENBQUMsSUFBSSxRQUFRLElBQUk7QUFDM0QsY0FBTSxLQUFLLGFBQWEsS0FBSyxLQUFLO0FBQ2xDLGNBQU0sUUFBUSxHQUFHLGFBQWEsWUFBWTtBQUMxQyxZQUFJLEtBQUs7QUFDVCxZQUFJLGNBQWM7QUFDbEIsWUFBSSxPQUFPLGNBQWMsT0FBTztBQUNoQyxjQUFNLEtBQUssS0FBSyxLQUFLLElBQUksWUFBWSxLQUFLLEVBQUUsS0FBSyxJQUFJO0FBQ3JELGNBQU0sS0FBSztBQUNYLGNBQU0sS0FBSyxPQUFPLE9BQU8sT0FBTyxPQUFPLE1BQU0sS0FBSyxJQUFJLFNBQVM7QUFDL0QsY0FBTSxLQUFLLEtBQUssSUFBSSxLQUFLLE1BQU0sR0FBRyxLQUFLLElBQUksS0FBSyxRQUFRLEtBQUssTUFBTSxHQUFHLE9BQU8sTUFBTSxDQUFDO0FBQ3BGLFlBQUksVUFBVSxJQUFJLEVBQUU7QUFDcEIsY0FBTSxZQUFZLE9BQU8sT0FBTztBQUNoQyxZQUFJLE1BQU0sV0FBVyxTQUFTO0FBQzlCLGFBQUssY0FBYyxLQUFLLENBQUMsS0FBSyxLQUFLLENBQUMsS0FBSyxLQUFLLElBQUksSUFBSSxHQUFHO0FBQ3pELFlBQUksWUFBWSxXQUFXLDZCQUE2QjtBQUN4RCxZQUFJLEtBQUs7QUFDVCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxjQUFjLFdBQVcsWUFBWTtBQUN6QyxZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksZUFBZTtBQUNuQixZQUFJLFNBQVMsT0FBTyxHQUFHLEdBQUc7QUFDMUIsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUdBLFVBQUksS0FBSyxXQUFXLE1BQU0sa0JBQWtCLE1BQU07QUFDaEQsY0FBTSxRQUFRLE1BQU0sZ0JBQWdCLGdCQUFnQjtBQUNwRCxjQUFNLEtBQUs7QUFDWCxjQUFNLFFBQVEsSUFBSSxLQUFLLElBQUksTUFBTSxVQUFVLENBQUcsSUFBSTtBQUNsRCxjQUFNLEtBQUssT0FBTyxPQUFPLE9BQU8sT0FBTyxNQUFNLE1BQU0sSUFBSSxNQUFNLG1CQUFtQjtBQUNoRixZQUFJLEtBQUs7QUFDVCxZQUFJLGNBQWMsWUFBWSxNQUFNLGVBQWU7QUFDbkQsWUFBSSxPQUFPLGNBQWMsT0FBTztBQUNoQyxjQUFNLEtBQUssS0FBSyxLQUFLLElBQUksWUFBWSxLQUFLLEVBQUUsS0FBSyxJQUFJO0FBQ3JELGNBQU0sS0FBSyxPQUFPO0FBQ2xCLFlBQUksVUFBVSxJQUFJLEVBQUU7QUFDcEIsWUFBSSxNQUFNLE9BQU8sS0FBSztBQUN0QixhQUFLLGNBQWMsS0FBSyxDQUFDLEtBQUssS0FBSyxDQUFDLEtBQUssS0FBSyxJQUFJLElBQUksRUFBRTtBQUN4RCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxLQUFLO0FBQ1QsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksZUFBZTtBQUNuQixZQUFJLFNBQVMsT0FBTyxHQUFHLEdBQUc7QUFDMUIsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGlCQUFpQixLQUErQixPQUEwQjtBQUNoRixpQkFBVyxRQUFRLE1BQU0sY0FBYztBQUNyQyxZQUFJLEtBQUssWUFBWSxLQUFLLEtBQUssWUFBWSxFQUFHO0FBQzlDLGNBQU0sU0FBUyxLQUFLLFlBQVksS0FBSyxTQUFTO0FBQzlDLGNBQU0sT0FBTyxNQUFNLE1BQU0sS0FBSyxTQUFTO0FBQ3ZDLFlBQUksQ0FBQyxVQUFVLENBQUMsS0FBTTtBQUV0QixjQUFNLFNBQVMsS0FBSyxZQUFZO0FBQ2hDLGNBQU0sVUFBVSxPQUFPLFNBQVMsU0FBUyxPQUFPO0FBQ2hELGNBQU0sVUFBVSxPQUFPLFNBQVMsS0FBSyxJQUFJLE1BQU0sS0FBSyxLQUFLLFVBQVUsSUFBSTtBQUN2RSxjQUFNLFlBQVksVUFBVSxLQUFLLFVBQVUsUUFBUTtBQUVuRCxjQUFNLElBQUksYUFBYSxLQUFLLFFBQVE7QUFDcEMsY0FBTSxPQUFPLEtBQUssSUFBSSxLQUFLLFdBQVcsS0FBSyxFQUFFO0FBQzdDLGNBQU0sU0FBUyxLQUFLLGVBQWUsS0FBSyxRQUFRLElBQUksS0FBSyxPQUFPO0FBQ2hFLGNBQU0sU0FBUyxLQUFLLGVBQWUsS0FBSyxRQUFRLElBQUksS0FBSyxPQUFPLElBQUk7QUFHcEUsY0FBTSxJQUFJLFVBQVUsVUFBVSxVQUFVO0FBQ3hDLGNBQU0sSUFBSSxVQUFVLFVBQVUsVUFBVSxJQUFJLE9BQU8sS0FBSztBQUN4RCxjQUFNLE1BQU0sS0FBSyxZQUFZLElBQUksS0FBSyxZQUFZO0FBQ2xELGNBQU0sUUFBUSxPQUFPLE9BQU8sWUFBWSxLQUFLLFFBQVEsSUFBSSxPQUFPO0FBQ2hFLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLFdBQVcsQ0FBQztBQUUzQyxZQUFJLEtBQUs7QUFDVCxZQUFJLGNBQWM7QUFDbEIsWUFBSSxVQUFVLEdBQUcsQ0FBQztBQUNsQixZQUFJLE9BQU8sR0FBRztBQUNkLFlBQUksTUFBTSxPQUFPLEtBQUs7QUFDdEIsWUFBSSxjQUFjLGtCQUFrQixPQUFPLE9BQU8sS0FBSyxRQUFRLENBQUMsQ0FBQztBQUNqRSxZQUFJLGFBQWEsSUFBSSxPQUFPO0FBQzVCLFlBQUksZ0JBQWdCLElBQUksT0FBTztBQUMvQixhQUFLLGFBQWEsS0FBSyxPQUFPLE9BQU8sT0FBTyxLQUFLO0FBQ2pELFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBQUEsSUFFUSxlQUNOLEtBQ0EsTUFDQSxjQUNBLEdBQ0EsR0FDQSxlQUNNO0FBQ04sWUFBTSxVQUFVLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLFlBQVksQ0FBQztBQUNyRCxZQUFNLFFBQVEsZUFBZSxPQUFPO0FBQ3BDLFlBQU0sUUFBUSxRQUFRLEtBQUs7QUFDM0IsWUFBTSxXQUFXLFNBQVM7QUFDMUIsWUFBTSxTQUFTLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxLQUFLLElBQUksS0FBSyxDQUFDLENBQUM7QUFDdkQsWUFBTSxPQUFPLEtBQUssSUFBSSxLQUFLO0FBQzNCLFlBQU0sU0FBUyxJQUFJLE9BQU87QUFDMUIsWUFBTSxRQUFRLEtBQUssSUFBSSxRQUFRLENBQUMsSUFBSTtBQUVwQyxVQUFJLEtBQUs7QUFDVCxVQUFJLE9BQU8sTUFBTztBQUNoQixZQUFJLFVBQVUsR0FBRyxDQUFDLE9BQU8sSUFBSSxJQUFJO0FBQ2pDLFlBQUksVUFBVSxHQUFHLE9BQU8sR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLE1BQ3BDO0FBQ0EsVUFBSSxNQUFNLFFBQVEsTUFBTTtBQUV4QixVQUFJLGNBQWMsZ0JBQ2QsNkJBQ0Esa0JBQWtCLE1BQU0sT0FBTyxNQUFNLFFBQVEsQ0FBQyxDQUFDO0FBQ25ELFVBQUksYUFBYSxnQkFBZ0IsS0FBSyxJQUFJLE9BQU87QUFDakQsVUFBSSxnQkFBZ0IsZ0JBQWdCLElBQUksSUFBSSxPQUFPO0FBRW5ELFVBQUksQ0FBQyxVQUFVO0FBQ2IsYUFBSyxhQUFhLEtBQUssR0FBRyxDQUFDO0FBQUEsTUFDN0IsT0FBTztBQUNMLGFBQUssYUFBYSxLQUFLLE1BQU0sR0FBRyxHQUFHLGFBQWE7QUFFaEQsWUFBSSxRQUFRLE9BQU8sUUFBUSxNQUFNO0FBQy9CLGdCQUFNLFVBQVUsUUFBUSxPQUFPO0FBQy9CLGdCQUFNLGFBQWEsS0FBSyxJQUFJLFNBQVMsS0FBSyxFQUFFLElBQUk7QUFDaEQsZ0JBQU0sSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLElBQUk7QUFDaEMsY0FBSSxLQUFLO0FBQ1QsZUFBSyxjQUFjLEtBQUssQ0FBQyxJQUFJLEtBQUssQ0FBQyxJQUFJLEtBQUssR0FBRyxHQUFHLENBQUM7QUFDbkQsY0FBSSxLQUFLO0FBQ1QsZ0JBQU0sT0FBTyxJQUFJLHFCQUFxQixDQUFDLElBQUksS0FBSyxDQUFDLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxHQUFHO0FBQzFFLGVBQUssYUFBYSxHQUFHLHdCQUF3QjtBQUM3QyxlQUFLLGFBQWEsS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLE1BQU0sTUFBTSxDQUFDLEdBQUcsdUJBQXVCLFdBQVcsUUFBUSxDQUFDLENBQUMsR0FBRztBQUN6RyxlQUFLLGFBQWEsR0FBRyx3QkFBd0I7QUFDN0MsY0FBSSxZQUFZO0FBQ2hCLGNBQUksU0FBUyxDQUFDLElBQUksS0FBSyxDQUFDLElBQUksS0FBSyxHQUFHLENBQUM7QUFDckMsY0FBSSxRQUFRO0FBQUEsUUFDZDtBQUFBLE1BQ0Y7QUFFQSxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSxhQUFhLEtBQStCLEdBQVcsR0FBaUI7QUFDOUUsWUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksSUFBSTtBQUNoQyxVQUFJLEtBQUs7QUFDVCxXQUFLLGNBQWMsS0FBSyxDQUFDLElBQUksS0FBSyxDQUFDLElBQUksS0FBSyxHQUFHLEdBQUcsQ0FBQztBQUNuRCxVQUFJLEtBQUs7QUFFVCxVQUFJLEtBQUssT0FBTyxVQUFVO0FBQ3hCLFlBQUk7QUFBQSxVQUNGLEtBQUssT0FBTztBQUFBLFVBQ1osY0FBYztBQUFBLFVBQ2QsY0FBYztBQUFBLFVBQ2QsY0FBYztBQUFBLFVBQ2QsY0FBYztBQUFBLFVBQ2QsQ0FBQyxJQUFJO0FBQUEsVUFDTCxDQUFDLElBQUk7QUFBQSxVQUNMO0FBQUEsVUFDQTtBQUFBLFFBQ0Y7QUFBQSxNQUNGLE9BQU87QUFDTCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxTQUFTLENBQUMsSUFBSSxLQUFLLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQztBQUNyQyxZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksV0FBVyxDQUFDLElBQUksTUFBTSxHQUFHLENBQUMsSUFBSSxNQUFNLEdBQUcsSUFBSSxHQUFHLElBQUksQ0FBQztBQUFBLE1BQ3pEO0FBQ0EsVUFBSSxRQUFRO0FBRVosV0FBSyxjQUFjLEtBQUssQ0FBQyxJQUFJLEtBQUssQ0FBQyxJQUFJLEtBQUssR0FBRyxHQUFHLENBQUM7QUFDbkQsVUFBSSxZQUFZO0FBQ2hCLFVBQUksY0FBYztBQUNsQixVQUFJLE9BQU87QUFBQSxJQUNiO0FBQUEsSUFFUSxhQUNOLEtBQ0EsTUFDQSxHQUNBLEdBQ0EsZUFDTTtBQUNOLFlBQU0sSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLElBQUk7QUFDaEMsWUFBTSxRQUFRLEtBQUssU0FBUyxZQUFZLEtBQUssU0FBUztBQUN0RCxZQUFNLE1BQU0sUUFBUSxZQUFZO0FBQ2hDLFlBQU0sVUFBVSxZQUFZLEtBQUssSUFBSTtBQUNyQyxZQUFNLFVBQVUsWUFBWSxLQUFLLElBQUk7QUFFckMsV0FBSyxjQUFjLEtBQUssQ0FBQyxJQUFJLEtBQUssQ0FBQyxJQUFJLEtBQUssR0FBRyxHQUFHLENBQUM7QUFDbkQsWUFBTSxPQUFPLElBQUkscUJBQXFCLENBQUMsSUFBSSxLQUFLLENBQUMsSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUc7QUFDMUUsV0FBSyxhQUFhLEdBQUcsU0FBUztBQUM5QixXQUFLLGFBQWEsR0FBRyxTQUFTO0FBQzlCLFVBQUksWUFBWTtBQUNoQixVQUFJLEtBQUs7QUFFVCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxhQUFhO0FBQ2pCLFVBQUksZ0JBQWdCO0FBRXBCLFVBQUksWUFBWSxnQkFBZ0IsTUFBTTtBQUN0QyxVQUFJLGNBQWMsZ0JBQWdCLFlBQVk7QUFDOUMsVUFBSSxPQUFPO0FBRVgsV0FBSyxjQUFjLEtBQUssQ0FBQyxJQUFJLE1BQU0sS0FBSyxDQUFDLElBQUksTUFBTSxLQUFLLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsSUFBSSxDQUFDLENBQUM7QUFDeEYsVUFBSSxZQUFZO0FBQ2hCLFVBQUksY0FBYztBQUNsQixVQUFJLE9BQU87QUFFWCxZQUFNLGFBQWEsS0FBSyxNQUFNLElBQUksSUFBSTtBQUN0QyxZQUFNLGFBQWEsS0FBSyxNQUFNLElBQUksSUFBSTtBQUN0QyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZUFBZTtBQUNuQixVQUFJLE9BQU8sT0FBTyxVQUFVLE1BQU0sWUFBWTtBQUM5QyxVQUFJLFNBQVMsU0FBUyxDQUFDLElBQUksTUFBTSxJQUFJLE1BQU0sQ0FBQyxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQzlELFVBQUksT0FBTyxHQUFHLFVBQVU7QUFDeEIsVUFBSSxTQUFTLFNBQVMsQ0FBQyxJQUFJLE1BQU0sSUFBSSxNQUFNLENBQUMsSUFBSSxNQUFNLElBQUksSUFBSTtBQUU5RCxVQUFJLEtBQUs7QUFDVCxVQUFJLE9BQU8sS0FBSyxFQUFFO0FBQ2xCLFVBQUksT0FBTyxPQUFPLFVBQVUsTUFBTSxZQUFZO0FBQzlDLFVBQUksU0FBUyxTQUFTLENBQUMsSUFBSSxNQUFNLElBQUksTUFBTSxDQUFDLElBQUksTUFBTSxJQUFJLElBQUk7QUFDOUQsVUFBSSxPQUFPLEdBQUcsVUFBVTtBQUN4QixVQUFJLFNBQVMsU0FBUyxDQUFDLElBQUksTUFBTSxJQUFJLE1BQU0sQ0FBQyxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQzlELFVBQUksUUFBUTtBQUVaLFVBQUksWUFBWTtBQUNoQixVQUFJLGVBQWU7QUFDbkIsVUFBSSxLQUFLLFFBQVEsTUFBTSxLQUFLLFFBQVEsSUFBSTtBQUN0QyxZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksR0FBRyxHQUFHLElBQUksTUFBTSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3RDLFlBQUksWUFBWSxRQUFRLDRCQUE0QjtBQUNwRCxZQUFJLEtBQUs7QUFDVCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxjQUFjO0FBQ2xCLFlBQUksT0FBTztBQUVYLFlBQUksWUFBWTtBQUNoQixZQUFJLE9BQU8sT0FBTyxLQUFLLE1BQU0sSUFBSSxJQUFJLENBQUMsTUFBTSxZQUFZO0FBQ3hELFlBQUksU0FBUyxTQUFTLEdBQUcsQ0FBQyxJQUFJLElBQUk7QUFDbEMsWUFBSSxPQUFPLEdBQUcsS0FBSyxNQUFNLElBQUksSUFBSSxDQUFDO0FBQ2xDLFlBQUksU0FBUyxTQUFTLEdBQUcsSUFBSSxJQUFJO0FBQUEsTUFDbkMsV0FBVyxLQUFLLFNBQVMsSUFBSTtBQUMzQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxPQUFPLEdBQUcsS0FBSyxNQUFNLElBQUksSUFBSSxDQUFDO0FBQ2xDLFlBQUksU0FBUyxTQUFTLEdBQUcsQ0FBQztBQUFBLE1BQzVCLE9BQU87QUFDTCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxPQUFPLEdBQUcsS0FBSyxNQUFNLElBQUksSUFBSSxDQUFDO0FBQ2xDLFlBQUksU0FBUyxTQUFTLEdBQUcsQ0FBQztBQUFBLE1BQzVCO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQWdCLEtBQStCLE9BQTJCO0FBQ2hGLFlBQU0sV0FBVyxLQUFLLGFBQWEsS0FBSyxhQUFhLEtBQUs7QUFDMUQsaUJBQVcsS0FBSyxPQUFPO0FBQ3JCLFlBQUksRUFBRSxZQUFZLEtBQUssRUFBRSxZQUFZLEVBQUc7QUFDeEMsY0FBTSxJQUFJLGFBQWEsRUFBRSxRQUFRO0FBQ2pDLGNBQU0sT0FBTyxLQUFLLElBQUksRUFBRSxXQUFXLEtBQUssRUFBRTtBQUcxQyxjQUFNLEtBQUssRUFBRSxNQUFNLEVBQUU7QUFDckIsY0FBTSxLQUFLLEVBQUUsTUFBTSxFQUFFO0FBQ3JCLGNBQU0sT0FBTyxLQUFLLE1BQU0sSUFBSSxFQUFFLEtBQUs7QUFDbkMsY0FBTSxLQUFLLENBQUMsS0FBSztBQUNqQixjQUFNLEtBQUssS0FBSztBQUVoQixjQUFNLFVBQVUsRUFBRSxRQUFRLEtBQUssSUFBSSxLQUFLLEVBQUUsY0FBYztBQUN4RCxjQUFNLFVBQVUsRUFBRSxRQUFRLEtBQUssSUFBSSxLQUFLLEVBQUUsY0FBYztBQUN4RCxjQUFNLFFBQVEsVUFBVSxPQUFPLEVBQUU7QUFDakMsY0FBTSxRQUFRLE9BQU8sT0FBTyxRQUFRLElBQUksUUFBUTtBQUNoRCxjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsRUFBRSxXQUFXLENBQUMsSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLEVBQUUsWUFBWSxDQUFDO0FBQzVFLGNBQU0sT0FBTyxXQUFXO0FBRXhCLFlBQUksS0FBSztBQUNULFlBQUksY0FBYztBQUdsQixZQUFJLFVBQVU7QUFDZCxZQUFJO0FBQUEsVUFDRjtBQUFBLFVBQ0EsVUFBVTtBQUFBLFVBQ1YsWUFBWSxPQUFPLE9BQU87QUFBQSxVQUMxQixZQUFZLE9BQU8sT0FBTztBQUFBLFVBQzFCO0FBQUEsVUFDQTtBQUFBLFVBQ0EsS0FBSyxLQUFLO0FBQUEsUUFDWjtBQUNBLFlBQUksWUFBWSxrQkFBa0IsT0FBTyxPQUFPLE1BQU0sUUFBUSxDQUFDLENBQUM7QUFDaEUsWUFBSSxLQUFLO0FBR1QsYUFBSyxlQUFlLEtBQUssU0FBUyxPQUFPLE1BQU0sRUFBRSxVQUFVO0FBQzNELFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBQUEsSUFFUSxhQUFhLEtBQXFDO0FBQ3hELGlCQUFXLEtBQUssS0FBSyxVQUFVO0FBQzdCLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxJQUFJLEVBQUUsT0FBTyxFQUFFLE9BQU87QUFDaEQsWUFBSSxLQUFLO0FBQ1QsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWSxPQUFPLEVBQUUsR0FBRztBQUM1QixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLE9BQU8sT0FBTyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ2hELFlBQUksS0FBSztBQUNULFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUNOLEtBQ0EsR0FDQSxHQUNBLEdBQ0EsR0FDQSxHQUNNO0FBQ04sWUFBTSxNQUFNLEtBQUssSUFBSSxHQUFHLElBQUksS0FBSyxJQUFJLEdBQUc7QUFDeEMsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLElBQUksS0FBSyxDQUFDO0FBQ3JCLFVBQUksTUFBTSxJQUFJLEdBQUcsR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLEdBQUc7QUFDckMsVUFBSSxNQUFNLElBQUksR0FBRyxJQUFJLEdBQUcsR0FBRyxJQUFJLEdBQUcsR0FBRztBQUNyQyxVQUFJLE1BQU0sR0FBRyxJQUFJLEdBQUcsR0FBRyxHQUFHLEdBQUc7QUFDN0IsVUFBSSxNQUFNLEdBQUcsR0FBRyxJQUFJLEdBQUcsR0FBRyxHQUFHO0FBQzdCLFVBQUksVUFBVTtBQUFBLElBQ2hCO0FBQUEsRUFDRjs7O0FDL3REQSxXQUFTLEtBQTRCLElBQWU7QUFDbEQsVUFBTSxLQUFLLFNBQVMsZUFBZSxFQUFFO0FBQ3JDLFFBQUksQ0FBQyxHQUFJLE9BQU0sSUFBSSxNQUFNLHdCQUF3QixFQUFFLEVBQUU7QUFDckQsV0FBTztBQUFBLEVBQ1Q7QUFFQSxpQkFBZSxPQUFzQjtBQUVuQyxRQUFJLFNBQVMsT0FBTyxPQUFPO0FBQ3pCLFlBQU0sUUFBUSxLQUFLO0FBQUEsUUFDakIsU0FBUyxNQUFNO0FBQUEsUUFDZixJQUFJLFFBQVEsQ0FBQyxZQUFZLFdBQVcsU0FBUyxHQUFHLENBQUM7QUFBQSxNQUNuRCxDQUFDO0FBQUEsSUFDSDtBQUVBLFVBQU0sU0FBUyxLQUF3QixjQUFjO0FBQ3JELFVBQU0sZUFBZSxLQUFxQixlQUFlO0FBQ3pELFVBQU0sVUFBVSxLQUFxQixVQUFVO0FBQy9DLFVBQU0sYUFBYSxLQUFxQixhQUFhO0FBQ3JELFVBQU0saUJBQWlCLEtBQXFCLGlCQUFpQjtBQUM3RCxVQUFNLGdCQUFnQixLQUFxQixnQkFBZ0I7QUFDM0QsVUFBTSxpQkFBaUIsS0FBcUIsaUJBQWlCO0FBQzdELFVBQU0sWUFBWSxLQUFxQixZQUFZO0FBQ25ELFVBQU0sZUFBZSxLQUFxQixnQkFBZ0I7QUFDMUQsVUFBTSxpQkFBaUIsS0FBcUIsa0JBQWtCO0FBQzlELFVBQU0sbUJBQW1CLEtBQXlCLG9CQUFvQjtBQUN0RSxVQUFNLGdCQUFnQixLQUEyQixpQkFBaUI7QUFFbEUsVUFBTSxXQUFXLEtBQXdCLFdBQVc7QUFDcEQsVUFBTSxXQUFXLEtBQXdCLFdBQVc7QUFDcEQsVUFBTSxnQkFBZ0IsS0FBd0IsaUJBQWlCO0FBQy9ELFVBQU0sVUFBVSxLQUF3QixVQUFVO0FBRWxELFVBQU0sU0FBUyxLQUF3QixTQUFTO0FBQ2hELFVBQU0sV0FBVyxLQUF3QixXQUFXO0FBQ3BELFVBQU0sVUFBVSxLQUF3QixVQUFVO0FBQ2xELFVBQU0sY0FBYyxLQUF3QixjQUFjO0FBQzFELFVBQU0sVUFBVSxLQUF3QixVQUFVO0FBRWxELFVBQU0sZUFBZSxLQUF3QixnQkFBZ0I7QUFDN0QsVUFBTSxXQUFXLEtBQXdCLFdBQVc7QUFDcEQsVUFBTSxjQUFjLEtBQXdCLGVBQWU7QUFDM0QsVUFBTSxnQkFBZ0IsS0FBd0IsaUJBQWlCO0FBQy9ELFVBQU0sbUJBQW1CLEtBQXdCLHFCQUFxQjtBQUV0RSxVQUFNLFdBQVcsS0FBc0IsV0FBVztBQUNsRCxVQUFNLFdBQVcsS0FBc0IsV0FBVztBQUVsRCxVQUFNLFdBQVcsSUFBSSxjQUFjLE1BQU07QUFDekMsVUFBTSxRQUFRLElBQUksYUFBYTtBQUcvQixhQUFTLFdBQVcsRUFBRSxNQUFNLE1BQU07QUFBQSxJQUFDLENBQUM7QUFFcEMsVUFBTSxXQUFXLENBQUMsTUFBeUI7QUFDekMsWUFBTSxVQUFVLEVBQUUsVUFBVTtBQUM1QixtQkFBYSxVQUFVLE9BQU8sVUFBVSxDQUFDLE9BQU87QUFDaEQsY0FBUSxVQUFVLE9BQU8sVUFBVSxPQUFPO0FBRTFDLGVBQVMsY0FBYyxFQUFFLE1BQU0sYUFBYSxlQUFlO0FBQzNELGVBQVMsY0FBYyxHQUFHLEVBQUUsTUFBTSxRQUFRO0FBQzFDLGNBQVEsY0FBYyxFQUFFLE1BQU0sUUFBUSxVQUFVO0FBQ2hELGNBQVEsYUFBYSxnQkFBZ0IsT0FBTyxFQUFFLE1BQU0sS0FBSyxDQUFDO0FBRTFELFVBQUksUUFBUztBQUViLFlBQU0sY0FBYyxFQUFFLFVBQVU7QUFDaEMsWUFBTSxjQUFjLEVBQUUsVUFBVTtBQUdoQyxZQUFNLGFBQWEsZUFBZSxFQUFFLGFBQWE7QUFDakQscUJBQWUsVUFBVSxPQUFPLFVBQVUsQ0FBQyxVQUFVO0FBQ3JELFVBQUksY0FBYyxFQUFFLFVBQVU7QUFDNUIsY0FBTSxZQUFZLEVBQUUsU0FBUyxnQkFBZ0I7QUFDN0MsdUJBQWUsVUFBVSxPQUFPLGNBQWMsU0FBUztBQUN2RCxzQkFBYyxjQUFjLFlBQ3hCLFlBQVksRUFBRSxTQUFTLE9BQU8sZUFBZSxDQUFDLFlBQzlDLEdBQUcsRUFBRSxTQUFTLFVBQVUsVUFBVSxFQUFFLFNBQVMsT0FBTyxlQUFlLENBQUM7QUFDeEUsdUJBQWUsY0FBYyxFQUFFLFNBQVMsWUFDcEMsNkJBQ0EsRUFBRSxTQUFTLHVCQUF1QixFQUFFLFNBQVMsaUJBQzNDLEdBQUcsRUFBRSxTQUFTLGFBQWEsZUFBZSxFQUFFLDhCQUM1QyxFQUFFLFNBQVMsYUFBYSxlQUFlO0FBQUEsTUFDL0M7QUFHQSxnQkFBVSxVQUFVLE9BQU8sVUFBVSxlQUFlLFdBQVc7QUFDL0QsZ0JBQVUsVUFBVSxPQUFPLGNBQWMsRUFBRSxnQkFBZ0IsQ0FBQyxlQUFlLENBQUMsV0FBVztBQUN2RixnQkFBVSxVQUFVLE9BQU8sY0FBYyxDQUFDLEVBQUUsZ0JBQWdCLENBQUMsZUFBZSxDQUFDLFdBQVc7QUFDeEYsbUJBQWEsVUFBVSxPQUFPLFVBQVUsQ0FBQyxXQUFXO0FBQ3BELHFCQUFlLFVBQVUsT0FBTyxVQUFVLENBQUMsV0FBVztBQUV0RCxVQUFJLGFBQWE7QUFDZixZQUFJLEVBQUUsb0JBQW9CO0FBQ3hCLDJCQUFpQixjQUFjO0FBQy9CLHdCQUFjLGNBQWMsK0NBQStDLEVBQUUsWUFBWSxlQUFlLENBQUM7QUFDekcsd0JBQWMsVUFBVSxJQUFJLFFBQVE7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsMkJBQWlCLGNBQWM7QUFDL0Isd0JBQWMsY0FBYztBQUM1Qix3QkFBYyxVQUFVLE9BQU8sUUFBUTtBQUFBLFFBQ3pDO0FBQUEsTUFDRjtBQUVBLFVBQUksYUFBYTtBQUNmLHFCQUFhLFVBQVUsT0FBTyxVQUFVLEVBQUUsZ0JBQWdCLEVBQUUsa0JBQWtCO0FBQzlFLGlCQUFTLFVBQVUsT0FBTyxVQUFVLENBQUMsRUFBRSxZQUFZO0FBQ25ELG9CQUFZLFVBQVUsT0FBTyxVQUFVLEVBQUUsRUFBRSxnQkFBZ0IsRUFBRSxtQkFBbUI7QUFBQSxNQUNsRjtBQUdBLGFBQU8sV0FBVyxDQUFDLEVBQUU7QUFDckIsYUFBTyxZQUFZLDBCQUEwQixFQUFFLFFBQVEsZ0NBQWdDLEVBQUUsT0FBTztBQUVoRyxlQUFTLFdBQVcsQ0FBQyxFQUFFO0FBQ3ZCLGVBQVMsWUFBWSxrRUFBK0QsRUFBRSxTQUFTO0FBRS9GLGNBQVEsVUFBVSxPQUFPLFVBQVUsQ0FBQyxFQUFFLE9BQU87QUFDN0MsY0FBUSxXQUFXLENBQUMsRUFBRTtBQUN0QixjQUFRLFlBQVksMkRBQTJELEVBQUUsUUFBUTtBQUV6RixrQkFBWSxVQUFVLE9BQU8sVUFBVSxDQUFDLEVBQUUsV0FBVztBQUNyRCxrQkFBWSxXQUFXLENBQUMsRUFBRTtBQUMxQixrQkFBWSxZQUFZLGdFQUFnRSxFQUFFLFlBQVk7QUFFdEcsY0FBUSxXQUFXLENBQUMsRUFBRTtBQUFBLElBQ3hCO0FBRUEsVUFBTSxPQUFPLElBQUksZUFBZSxVQUFVLE9BQU8sUUFBUTtBQUN6RCxhQUFTLEtBQUssV0FBVyxDQUFDO0FBRzFCLGFBQVMsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLGNBQWMsQ0FBQztBQUM3RCxXQUFPLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxTQUFTLEtBQUssQ0FBQztBQUMzRCxhQUFTLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxTQUFTLElBQUksQ0FBQztBQUM1RCxZQUFRLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxVQUFVLENBQUM7QUFDeEQsWUFBUSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssVUFBVSxDQUFDO0FBQ3hELGdCQUFZLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxjQUFjLENBQUM7QUFDaEUsaUJBQWEsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLGVBQWUsQ0FBQztBQUNsRSxhQUFTLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxZQUFZLENBQUM7QUFDM0QsZ0JBQVksaUJBQWlCLFNBQVMsTUFBTSxLQUFLLGNBQWMsQ0FBQztBQUNoRSxrQkFBYyxpQkFBaUIsU0FBUyxNQUFNLEtBQUssWUFBWSxDQUFDO0FBQ2hFLHFCQUFpQixpQkFBaUIsU0FBUyxNQUFNLEtBQUssY0FBYyxDQUFDO0FBRXJFLFlBQVEsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLFdBQVcsQ0FBQztBQUN6RCxhQUFTLGlCQUFpQixTQUFTLE1BQU07QUFDdkMsWUFBTSxPQUFPO0FBQ2IsWUFBTSxLQUFLLGNBQWM7QUFDekIsaUJBQVcsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUN0QyxDQUFDO0FBQ0Qsa0JBQWMsaUJBQWlCLFNBQVMsTUFBTTtBQUM1QyxZQUFNLEtBQUssY0FBYztBQUN6QixpQkFBVyxVQUFVLElBQUksUUFBUTtBQUFBLElBQ25DLENBQUM7QUFDRCxlQUFXLGlCQUFpQixTQUFTLENBQUMsTUFBTTtBQUMxQyxVQUFJLEVBQUUsV0FBVyxZQUFZO0FBQzNCLG1CQUFXLFVBQVUsSUFBSSxRQUFRO0FBQUEsTUFDbkM7QUFBQSxJQUNGLENBQUM7QUFHRCxXQUFPLGlCQUFpQixlQUFlLENBQUMsTUFBTTtBQUM1QyxZQUFNLE9BQU87QUFDYixVQUFJLFNBQVMscUJBQXFCLEVBQUUsU0FBUyxFQUFFLE9BQU8sR0FBRztBQUN2RCxhQUFLLGVBQWU7QUFBQSxNQUN0QjtBQUFBLElBQ0YsQ0FBQztBQUdELFdBQU8saUJBQWlCLFdBQVcsQ0FBQyxNQUFNO0FBQ3hDLFVBQUksRUFBRSxPQUFRO0FBQ2QsWUFBTSxNQUFNLEVBQUUsSUFBSSxZQUFZO0FBQzlCLFVBQUksUUFBUSxZQUFZLENBQUMsV0FBVyxVQUFVLFNBQVMsUUFBUSxHQUFHO0FBQ2hFLG1CQUFXLFVBQVUsSUFBSSxRQUFRO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLFlBQU0sT0FBTyxLQUFLLFlBQVk7QUFDOUIsVUFBSSxLQUFLLFVBQVUsWUFBWSxRQUFRLFdBQVcsUUFBUSxNQUFNO0FBQzlELFVBQUUsZUFBZTtBQUNqQixhQUFLLGNBQWM7QUFDbkI7QUFBQSxNQUNGO0FBQ0EsVUFBSSxRQUFRLEtBQUs7QUFDZixhQUFLLFdBQVc7QUFDaEI7QUFBQSxNQUNGO0FBQ0EsVUFBSSxLQUFLLFVBQVUsV0FBVztBQUM1QixZQUFJLFFBQVEsSUFBSyxNQUFLLGVBQWU7QUFBQSxpQkFDNUIsUUFBUSxPQUFPLFFBQVEsS0FBSztBQUNuQyxZQUFFLGVBQWU7QUFDakIsZUFBSyxTQUFTLEtBQUs7QUFBQSxRQUNyQixXQUFXLFFBQVEsSUFBSyxNQUFLLFNBQVMsSUFBSTtBQUFBLGlCQUNqQyxRQUFRLElBQUssTUFBSyxVQUFVO0FBQUEsaUJBQzVCLFFBQVEsS0FBSztBQUNwQixnQkFBTSxLQUFLLEtBQUssV0FBVztBQUMzQixjQUFJLEdBQUcsUUFBUyxNQUFLLFVBQVU7QUFBQSxtQkFDdEIsR0FBRyxZQUFhLE1BQUssY0FBYztBQUFBLFFBQzlDO0FBQUEsTUFDRixXQUFXLEtBQUssVUFBVSxpQkFBaUIsUUFBUSxXQUFXLFFBQVEsT0FBTyxRQUFRLE1BQU07QUFDekYsVUFBRSxlQUFlO0FBQ2pCLGNBQU0sS0FBSyxLQUFLLFdBQVc7QUFDM0IsWUFBSSxHQUFHLGFBQWMsTUFBSyxZQUFZO0FBQUEsaUJBQzdCLEdBQUcsbUJBQW9CLE1BQUssY0FBYztBQUFBLFlBQzlDLE1BQUssZUFBZTtBQUFBLE1BQzNCO0FBQUEsSUFDRixDQUFDO0FBR0QsVUFBTSxXQUFXLE1BQU0sU0FBUyxPQUFPO0FBQ3ZDLFdBQU8saUJBQWlCLFVBQVUsUUFBUTtBQUcxQyxRQUFJLFdBQVcsWUFBWSxJQUFJO0FBQy9CLFVBQU0sT0FBTyxDQUFDLFFBQWdCO0FBQzVCLFlBQU0sS0FBSyxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksSUFBSSxNQUFNLFlBQVksR0FBSSxDQUFDO0FBQzdELGlCQUFXO0FBQ1gsV0FBSyxLQUFLLEVBQUU7QUFDWixXQUFLLE9BQU87QUFDWiw0QkFBc0IsSUFBSTtBQUFBLElBQzVCO0FBQ0EsMEJBQXNCLElBQUk7QUFHMUIsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLEtBQUssWUFBWTtBQUFBLE1BQzFCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sT0FBTyxJQUFJO0FBQ2pCLFlBQUksWUFBWSxLQUFLLElBQUksR0FBRyxPQUFPO0FBQ25DLGVBQU8sWUFBWSxHQUFHO0FBQ3BCLGdCQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sU0FBUztBQUNuQyxlQUFLLEtBQUssRUFBRTtBQUNaLHVCQUFhO0FBQUEsUUFDZjtBQUNBLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFBQSxNQUNBLFFBQVE7QUFDTixhQUFLLFVBQVUsSUFBSTtBQUFBLE1BQ3JCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsYUFBSyxVQUFVLEtBQUs7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsYUFBYTtBQUNYLGFBQUssY0FBYztBQUFBLE1BQ3JCO0FBQUEsTUFDQSxPQUFPO0FBQ0wsYUFBSyxlQUFlO0FBQUEsTUFDdEI7QUFBQSxNQUNBLElBQUksUUFBUSxPQUFPO0FBQ2pCLGFBQUssU0FBUyxLQUFLO0FBQUEsTUFDckI7QUFBQSxNQUNBLE9BQU87QUFDTCxhQUFLLFVBQVU7QUFBQSxNQUNqQjtBQUFBLE1BQ0EsT0FBTztBQUNMLGFBQUssVUFBVTtBQUFBLE1BQ2pCO0FBQUEsTUFDQSxXQUFXO0FBQ1QsYUFBSyxjQUFjO0FBQUEsTUFDckI7QUFBQSxNQUNBLFlBQVk7QUFDVixhQUFLLGVBQWU7QUFBQSxNQUN0QjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxFQUFFLE1BQU0sQ0FBQyxRQUFRO0FBQ3BCLFlBQVEsTUFBTSxxQ0FBcUMsR0FBRztBQUFBLEVBQ3hELENBQUM7IiwKICAibmFtZXMiOiBbIkhvd2xlckdsb2JhbCIsICJIb3dsZXIiLCAiZSIsICJpIiwgIkhvd2wiLCAiU291bmQiLCAic3RyZW5ndGgiLCAiYm90dG9tRG9ja0giLCAicGxheUgiLCAiYm90UG9kVyIsICJib3RJbmZvSCIsICJib3RUcmF5SCIsICJib3RTdGF0dXNIIiwgImJvdFBvZEgiLCAiYm90Q2FyZFNwYWNpbmciLCAidG9wR2FwIiwgInRvcE9mZnNldFgiLCAidG9wUG9kWSIsICJodVBvZFciLCAiaHVDYXJkU2NhbGUiLCAiaHVDYXJkVyIsICJodUNhcmRIIiwgImh1UG9kSCIsICJodVNwbGl0WCIsICJodUF2YXRhclIiLCAiaHVQb2RZIiwgIm1pZENlbnRlclkiLCAic2lkZUNlbnRlclgiLCAic2lkZVBvZFkiLCAiaHVMZWZ0WCIsICJtYWtlQm90QW5jaG9yIl0KfQo=
