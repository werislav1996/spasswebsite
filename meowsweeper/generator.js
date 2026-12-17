'use strict';
importScripts('engine.js', 'solver.js');
self.onmessage = ({ data: { b, first, seed, attempts } }) => {
  self.postMessage(Meow.generate(b, first, seed, attempts));
};