// Item definitions. a = animation style, cost = survival crafting cost, at = station required to craft.
const list=(cat,rows)=>rows.map(([id,name,a,cost,at,desc])=>({id,name,cat,a,cost,at,desc}));
export const ITEMS=[
...list('Mining',[
 ['pickaxe','Pickaxe','swing',{wood:4},null,'Mine rocks for stone'],
 ['stone_pickaxe','Stone pickaxe','swing',{wood:3,stone:4},'crafting_bench','More stone, can mine iron ore'],
 ['iron_pickaxe','Iron pickaxe','swing',{wood:3,iron:3},'anvil','Fastest mining, most ore'],
 ['shovel','Shovel','dig',{wood:4},null,'Dig soil and clay'],
 ['axe','Axe','swing',{wood:4},null,'Chop trees for wood'],
 ['sledgehammer','Sledgehammer','swing',{wood:4,iron:3},'anvil','Smash a rock or block in one blow'],
 ['hand_drill','Hand drill','drill',{iron:3,planks:2},'workbench','Drill iron out of ore rocks'],
 ['hoe','Hoe','dig',{wood:3,stone:2},'crafting_bench','Till soil for planting']]),
...list('Building',[
 ['hammer','Hammer','strike',{wood:3,stone:2},null,'Build the selected block or repair one'],
 ['hand_saw','Hand saw','saw',{wood:2,iron:1},'anvil','Cut wood into planks'],
 ['chisel','Chisel','strike',{wood:1,iron:1},'anvil','Carve a placed block, or cut stone bricks'],
 ['trowel','Trowel','paint',{wood:2,stone:1},'crafting_bench','Lay a masonry block'],
 ['wrench','Wrench','turn',{iron:2},'anvil','Repair worn equipment'],
 ['screwdriver','Screwdriver','turn',{wood:1,iron:1},'anvil','Open or close doors and trapdoors'],
 ['pliers','Pliers','turn',{iron:2},'anvil','Twist iron into wire'],
 ['measuring_tape','Measuring tape','raise',{iron:1,cloth:1},'workbench','Measure distance between two points'],
 ['paintbrush','Paintbrush','paint',{wood:2,fiber:1},'crafting_bench','Paint one block'],
 ['paint_roller','Paint roller','paint',{wood:2,cloth:1},'workbench','Paint all nearby blocks'],
 ['crowbar','Crowbar','swing',{iron:3},'anvil','Remove a block and get material back'],
 ['level','Level','raise',{planks:2,iron:1},'workbench','Straighten and align a block'],
 ['hand_plane','Hand plane','saw',{planks:2,iron:1},'workbench','Smooth wooden blocks']]),
...list('Farming',[
 ['watering_can','Watering can','pour',{iron:2},'anvil','Water crops so they grow'],
 ['garden_rake','Garden rake','sweep',{wood:4},'crafting_bench','Fill holes and collect fibre'],
 ['garden_fork','Garden fork','dig',{wood:3,iron:2},'anvil','Turn soil into fertilizer'],
 ['pruning_shears','Pruning shears','turn',{iron:2},'anvil','Trim trees for fibre and seeds'],
 ['scythe','Scythe','sweep',{wood:4,iron:2},'anvil','Harvest ripe crops nearby'],
 ['seed_bag','Seed bag','pour',{cloth:1},'loom','Sow seeds on tilled soil'],
 ['fertilizer_bag','Fertilizer bag','pour',{cloth:1},'loom','Speed up a crop'],
 ['bucket','Bucket','pour',{iron:3},'anvil','Fill at water, pour on crops']]),
...list('Exploration',[
 ['compass','Compass','raise',{iron:2},'anvil','Heading and distance to start'],
 ['map','Map','raise',{fiber:3},'crafting_bench','Show the world map'],
 ['spyglass','Spyglass','raise',{iron:2,planks:1},'workbench','Long zoom'],
 ['flashlight','Flashlight','point',{iron:2,wire:1},'workbench','Light beam (on / off)'],
 ['lantern','Lantern','raise',{iron:1,wood:2},'crafting_bench','Light around you (on / off)'],
 ['binoculars','Binoculars','raise',{iron:3},'workbench','Zoom and find resources'],
 ['rope','Rope','turn',{fiber:4},null,'Tie a rope between two points'],
 ['ladder','Ladder','strike',{wood:6},'crafting_bench','Place, then climb up or down'],
 ['walking_stick','Walking stick','point',{wood:2},null,'Walk faster while held']]),
...list('Fishing & Craft',[
 ['fishing_rod','Fishing rod','cast',{wood:3,fiber:2},'crafting_bench','Cast, then press again on a bite'],
 ['fishing_net','Fishing net','sweep',{wood:2,fiber:6},'loom','Catch several fish'],
 ['crafting_bench','Crafting bench','strike',{wood:8},null,'Station: basic tools'],
 ['furnace','Furnace','strike',{stone:10},null,'Station: smelt iron ore'],
 ['anvil','Anvil','strike',{iron:4,stone:4},'furnace','Station: metal tools'],
 ['workbench','Workbench','strike',{planks:6,wood:4},'crafting_bench','Station: precision tools'],
 ['loom','Loom','strike',{wood:6,fiber:4},'crafting_bench','Station: weave cloth']]),
...list('Storage & Transport',[
 ['backpack','Backpack','raise',{fiber:4},null,'Open the inventory'],
 ['wooden_chest','Wooden chest','strike',{planks:4},'crafting_bench','Store and retrieve materials'],
 ['storage_crate','Storage crate','strike',{wood:6},'crafting_bench','Store materials in bulk'],
 ['toolbox','Toolbox','strike',{iron:2,planks:2},'workbench','Place it to repair your tools'],
 ['wheelbarrow','Wheelbarrow','strike',{planks:3,iron:2},'workbench','Push it: +50% from gathering'],
 ['handcart','Handcart','strike',{planks:6,iron:3},'workbench','Pull it: double gathering'],
 ['portable_container','Portable container','raise',{iron:2},'anvil','Carried storage you can open anywhere']])
];
export const ITEM=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
export const STATIONS=['crafting_bench','workbench','furnace','anvil','loom'];
export const CONTAINERS=['wooden_chest','storage_crate'];
export const VEHICLES=['wheelbarrow','handcart'];
export const PLACEABLE=[...STATIONS,...CONTAINERS,...VEHICLES,'toolbox','ladder'];
// Station recipes that turn materials into materials.
export const PROCESS={
  furnace:[{name:'Smelt iron',cost:{ore:2,wood:1},gives:{iron:1}}],
  loom:[{name:'Weave cloth',cost:{fiber:3},gives:{cloth:1}}],
  crafting_bench:[{name:'Make planks',cost:{wood:2},gives:{planks:2}}],
  workbench:[{name:'Make planks',cost:{wood:2},gives:{planks:3}}],
  anvil:[{name:'Draw wire',cost:{iron:1},gives:{wire:2}}]
};
