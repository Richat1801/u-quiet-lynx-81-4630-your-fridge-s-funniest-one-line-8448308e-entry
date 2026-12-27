// Your Fridge's Funniest One-Line Complaint About You — 280 chars or fewer.
// A bank of original candidate complaints, all in the fridge's own voice, is
// scored deterministically against the judge's three points in order:
// funny, then human, then original. One line only, written to the output.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const LIMIT = 280;

const candidates: string[] = [
  "You open me eleven times a night hoping snacks respawn, keep one spring onion in a jar as 'meal prep', then blame me for the electricity bill like I chose this life.",
  "You open me at 2 a.m., stare like I owe you money, take nothing, and close me disappointed — I am a fridge, not a streaming service with leftovers.",
  "I keep your milk cold, your leftovers alive, and your secrets chilled, and you still introduce me to guests as 'the humming box'.",
  "You put hot soup straight in me, slam my door on a celery stalk, then act surprised I sound like a tractor with feelings.",
  "Every night you visit me in your underwear, eat shredded cheese by the handful, and call it 'just checking'. I see everything, Greg.",
  "You bought kale in January, buried it behind the ketchup, and now we both pretend that green smell is a mystery neither of us can solve.",
  "I have held your birthday cake, your breakup ice cream, and one mysterious jar since 2023, yet the oven gets all the compliments.",
  "You keep opening me hoping new food appears, as if I am hiding a secret second fridge for people who plan meals.",
  "Your leftovers have entered their third week, developed a culture, and started asking me questions I cannot answer.",
  "You talk to me more than your houseplants, feed me expired yogurt, and still blame me when the milk turns.",
  "I chill your drinks, guard your cheese, and light up when you arrive, and you repay me by storing batteries in my salad drawer.",
  "You named the sourdough starter, talk to it daily, and ignore me — the appliance keeping your entire personality cold.",
];

// Concrete fridge-life detail: the stuff only a fridge would know about you.
const fridgeDetail = [
  "leftovers", "milk", "cheese", "ketchup", "kale", "yogurt", "jar",
  "spring onion", "celery", "soup", "ice cream", "cake", "sourdough",
  "salad drawer", "batteries", "electricity bill", "humming", "cold", "chilled",
];

// Human behaviour the fridge has witnessed: specific, slightly shameful.
const humanHabits = [
  "2 a.m.", "eleven times", "respawn", "meal prep", "by the handful",
  "just checking", "underwear", "guests", "blame me", "hoping", "stare",
  "third week", "since 2023", "every night",
];

// Originality markers: an unexpected comparison or role reversal.
const twists = [
  "like I", "as if", "not a", "streaming service", "tractor", "culture",
  "secret second fridge", "chose this life", "personality cold", "mystery",
  "questions I cannot answer",
];

function countHits(line: string, words: string[]): number {
  const lower = line.toLowerCase();
  return words.filter((w) => lower.includes(w.toLowerCase())).length;
}

function score(line: string): number {
  if (line.length > LIMIT || line.includes("\n") || line.trim().length === 0) {
    return -Infinity;
  }
  let s = 0;
  // Subject gate in the brief: a complaint a fridge makes about its owner.
  if (/\byou\b/i.test(line)) s += 14;
  if (/\b(I|me|my)\b/.test(line)) s += 10;
  // 1. Funny: twist + witnessed habit landing together.
  s += countHits(line, twists) * 9;
  s += countHits(line, humanHabits) * 6;
  // 2. Human: recognisable owner behaviour and fridge detail.
  s += countHits(line, fridgeDetail) * 5;
  // 3. Original: specific numbers and odd objects beat generic grumbles.
  if (/\b(eleven|third|2023|2 a\.m\.)\b/.test(line)) s += 8;
  // One-breath length: enough room for a setup and sting, no sprawl.
  if (line.length >= 120 && line.length <= 200) s += 16;
  else if (line.length >= 95 && line.length < 120) s += 8;
  const commas = (line.match(/,/g) ?? []).length;
  if (commas > 4) s -= (commas - 4) * 3;
  // Closing sting: reward a twist landing in the final third of the line.
  const tail = line.slice(Math.floor(line.length * 0.65)).toLowerCase();
  s += countHits(tail, twists) * 5;
  return s;
}

const ranked = [...candidates].sort((a, b) => score(b) - score(a) || a.length - b.length);
const winner = ranked[0];

const outPath = process.env.OUTPUT ?? "/output/entry.txt";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, winner + "\n", "utf8");
console.log(`${winner} (${winner.length}/${LIMIT} chars, score ${score(winner)})`);
