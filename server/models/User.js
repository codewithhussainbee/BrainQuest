const { Schema, model } = require('mongoose');
module.exports = model('User', new Schema({
  name: { type: String, required: true, unique: true, match: /^\w{3,20}$/ },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  xp: { type: Number, default: 0 },
  coins: { type: Number, default: 0 },
  best: { type: Number, default: 0 },
  run: { type: Schema.Types.Mixed, default: null }, // server-owned game state
}, { timestamps: true }));
