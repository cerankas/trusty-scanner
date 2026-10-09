const adjectives = "Able Active Agile Alert Alive Amused Angry Bright Brave Brief Broad Calm Clean Clear Clever Close Cozy Crisp Cute Deep Dense Dirk Eager Early Easy Elite Empty Equal Extra Faint Fair False Fancy Fast Fatal Fine Firm Flat Fond Free Fresh Full Gentle Giant Glad Grand Great Green Happy Hard Hardy Heavy High Huge Humble Idle Jolly Juicy Kind Large Light Live Lone Long Loose Loud Lucky Macro Mad Magic Major Neat New Next Nice Noble Odd Old Open Outer Pale Past Prime Proud Quick Quiet Rapid Ready Real Rich Right Rigid Ripe Rough Round Sad Safe Same Sharp Short Shifty Shy Silky Silly Standard Sharp Slim Slow Small Smart Smooth Soft Solid Sour Space Swift Sweet Tall Tame Tart Tasty Thick Thin Tiny Tough True Twin Vast Wide Wild Wise Young Zesty".split(' ');
const nouns = "Ant Badger Bat Bear Bee Beetle Bird Bison Boar Bobcat Buffalo Butterfly Camel Canary Cat Catfish Cheetah Chicken Chimpanzee Crab Crane Coyote Crow Deer Dingo Dog Dolphin Donkey Dove Duck Eagle Eel Elephant Emu Falcon Ferret Finch Flamingo Fox Frog Gecko Gerbil Giraffe Goat Goose Gorilla Gull Hamster Hare Hawk Hedgehog Heron Hippo Hornet Horse Hound Hyena Ibis Iguana Impala Jackal Jaguar Jay Jellyfish Kangaroo Koala Lemur Leopard Lion Lizard Llama Lobster Lynx Macaw Magpie Marlin Mongoose Monkey Moose Mouse Mule Octopus Ostrich Otter Owl Ox Panda Panther Parrot Peacock Pelican Penguin Pheasant Pig Pigeon Puma Python Quail Rabbit Raccoon Ram Rat Raven Rhino Salmon Seal Shark Sheep Sloth Snail Snake Sparrow Spider Squid Squirrel Stork Swan Tiger Toad Turkey Turtle Viper Walrus Wasp Weasel Whale Wolf Wombat Yak Zebra".split(' ');


function hash(str: string, seed: number) {
    let v = (2166136261 ^ seed) >>> 0

    for (let i = 0; i < str.length; i++) {
        v ^= str.charCodeAt(i);
        v = Math.imul(v, 16777619);
    }

    return v >>> 0;
}


export function randomName(seed: string) {
  const a = hash(seed, 1) % adjectives.length;
  const n = hash(seed, 2) % nouns.length;
  return `${adjectives[a]} ${nouns[n]}`
}
