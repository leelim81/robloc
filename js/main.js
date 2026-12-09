import { backend, validateName } from './backend.js';
import { audio } from './audio.js';
import { Input } from './input.js';
import { FX } from './fx.js';
import { OWNER_STATS, BADGES, BADGE_MAP, badgeSVG, badgeProgress, coinsOf, moneyOf, moneyCentsOf, formatBig, formatShort, levelInfo, playerLevel, normalizeProfile, totalPoints, careerOf, eloOf, gameStats, itemsOwned, SUPERPOWERS, isOwnerName, OWNER_WIN_CHANCE, OTHER_WIN_CHANCE, fakeNamesFor, fakeAvatarSeed, fakePoints, fakeWins, fakeMoney, fakeCoins, fakeBadges, WORLD_PLAYERS } from './economy.js';
import { SKINS, HAIRS, SHIRTS, HAIR_STYLES, HAIR_STYLE_LABELS, DEFAULT_AVATAR, drawPortrait, drawAvatarFull } from './art.js';
import soccer from './games/soccer.js';
import pickleball from './games/pickleball.js';
import baseball from './games/baseball.js';
import mall from './games/mall.js';
import guessprice from './games/guessprice.js';
import prizemachine from './games/prizemachine.js';
import prizemachine2 from './games/prizemachine2.js';
import maze from './games/maze.js';
import cooking from './games/cooking.js';
import bowling from './games/bowling.js';
import basketball from './games/basketball.js';
import archery from './games/archery.js';
import darts from './games/darts.js';
import fishing from './games/fishing.js';
import golf from './games/golf.js';
import acrobat from './games/acrobat.js';
import actor from './games/actor.js';
import alien from './games/alien.js';
import ambulance from './games/ambulance.js';
import anatomy from './games/anatomy.js';
import ant from './games/ant.js';
import aquarium from './games/aquarium.js';
import archaeologist from './games/archaeologist.js';
import astrology from './games/astrology.js';
import astronaut from './games/astronaut.js';
import racing from './games/racing.js';
import treasurehunt from './games/treasurehunt.js';
import swimming from './games/swimming.js';
import dance from './games/dance.js';
import gardening from './games/gardening.js';
import baking from './games/baking.js';
import skateboard from './games/skateboard.js';
import hideandseek from './games/hideandseek.js';
import magic from './games/magic.js';
import space from './games/space.js';
import volleyball from './games/volleyball.js';
import tennis from './games/tennis.js';
import hockey from './games/hockey.js';
import boxing from './games/boxing.js';
import karate from './games/karate.js';
import yoga from './games/yoga.js';
import running from './games/running.js';
import cycling from './games/cycling.js';
import climbing from './games/climbing.js';
import surfing from './games/surfing.js';
import skiing from './games/skiing.js';
import snowboarding from './games/snowboarding.js';
import iceskating from './games/iceskating.js';
import diving from './games/diving.js';
import sailing from './games/sailing.js';
import flying from './games/flying.js';
import driving from './games/driving.js';
import train from './games/train.js';
import building from './games/building.js';
import painting from './games/painting.js';
import music from './games/music.js';
import singing from './games/singing.js';
import chess from './games/chess.js';
import puzzle from './games/puzzle.js';
import memory from './games/memory.js';
import dominoes from './games/dominoes.js';
import fencing from './games/fencing.js';
import badminton from './games/badminton.js';
import cricket from './games/cricket.js';
import rugby from './games/rugby.js';
import lacrosse from './games/lacrosse.js';
import tabletennis from './games/tabletennis.js';
import pool from './games/pool.js';
import horseriding from './games/horseriding.js';
import camping from './games/camping.js';
import picnic from './games/picnic.js';
import zoo from './games/zoo.js';
import farm from './games/farm.js';
import circus from './games/circus.js';
import puppetshow from './games/puppetshow.js';
import storytelling from './games/storytelling.js';
import science from './games/science.js';
import robot from './games/robot.js';
import dinosaur from './games/dinosaur.js';
import pirate from './games/pirate.js';
import knight from './games/knight.js';
import ninja from './games/ninja.js';
import superhero from './games/superhero.js';
import detective from './games/detective.js';
import doctor from './games/doctor.js';
import vet from './games/vet.js';
import teacher from './games/teacher.js';
import writer from './games/writer.js';
import photographer from './games/photographer.js';
import librarian from './games/librarian.js';
import postman from './games/postman.js';
import mechanic from './games/mechanic.js';
import hairdresser from './games/hairdresser.js';
import fashion from './games/fashion.js';
import jeweller from './games/jeweller.js';
import toymaker from './games/toymaker.js';
import candymaker from './games/candymaker.js';
import icecreammaker from './games/icecreammaker.js';
import pizzamaker from './games/pizzamaker.js';
import burgermaker from './games/burgermaker.js';
import sushimaker from './games/sushimaker.js';
import juicemaker from './games/juicemaker.js';
import popcorn from './games/popcorn.js';
import movie from './games/movie.js';
import comedian from './games/comedian.js';
import clown from './games/clown.js';
import juggler from './games/juggler.js';
import strongman from './games/strongman.js';
import firefighter from './games/firefighter.js';
import lifeguard from './games/lifeguard.js';
import parkranger from './games/parkranger.js';
import explorer from './games/explorer.js';
import geologist from './games/geologist.js';
import astronomer from './games/astronomer.js';
import biologist from './games/biologist.js';
import chemist from './games/chemist.js';
import inventor from './games/inventor.js';
import engineer from './games/engineer.js';
import busdriver from './games/busdriver.js';
import taxidriver from './games/taxidriver.js';
import snowman from './games/snowman.js';
import sandcastle from './games/sandcastle.js';
import kite from './games/kite.js';
import balloon from './games/balloon.js';
import bubble from './games/bubble.js';
import snowball from './games/snowball.js';
import snowcone from './games/snowcone.js';
import lemonade from './games/lemonade.js';
import donutshop from './games/donutshop.js';
import chocolate from './games/chocolate.js';
import cakeshop from './games/cakeshop.js';
import bread from './games/bread.js';
import noodleshop from './games/noodleshop.js';
import sandwichshop from './games/sandwichshop.js';
import fruitshop from './games/fruitshop.js';
import flowershop from './games/flowershop.js';
import petshop from './games/petshop.js';
import bookshop from './games/bookshop.js';
import guitar from './games/guitar.js';
import piano from './games/piano.js';
import drums from './games/drums.js';
import violin from './games/violin.js';
import trumpet from './games/trumpet.js';
import flute from './games/flute.js';
import harp from './games/harp.js';
import karaoke from './games/karaoke.js';
import disco from './games/disco.js';
import party from './games/party.js';
import birthday from './games/birthday.js';
import christmas from './games/christmas.js';
import christmastree from './games/christmastree.js';
import halloween from './games/halloween.js';
import easter from './games/easter.js';
import newyear from './games/newyear.js';
import carnival from './games/carnival.js';
import rollercoaster from './games/rollercoaster.js';
import merrygoround from './games/merrygoround.js';
import bumpercars from './games/bumpercars.js';
import hauntedhouse from './games/hauntedhouse.js';
import escaperoom from './games/escaperoom.js';
import lasertag from './games/lasertag.js';
import waterfight from './games/waterfight.js';
import trampoline from './games/trampoline.js';
import playground from './games/playground.js';
import sandbox from './games/sandbox.js';
import swing from './games/swing.js';
import seesaw from './games/seesaw.js';
import tugofwar from './games/tugofwar.js';
import hopscotch from './games/hopscotch.js';
import hulahoop from './games/hulahoop.js';
import yoyo from './games/yoyo.js';
import butterfly from './games/butterfly.js';
import ladybug from './games/ladybug.js';
import bee from './games/bee.js';
import spider from './games/spider.js';
import snake from './games/snake.js';
import frog from './games/frog.js';
import turtle from './games/turtle.js';
import hamster from './games/hamster.js';
import parrot from './games/parrot.js';
import owl from './games/owl.js';
import eagle from './games/eagle.js';
import penguin from './games/penguin.js';
import polarbear from './games/polarbear.js';
import panda from './games/panda.js';
import koala from './games/koala.js';
import monkey from './games/monkey.js';
import elephant from './games/elephant.js';
import giraffe from './games/giraffe.js';
import tiger from './games/tiger.js';
import zebra from './games/zebra.js';
import hippo from './games/hippo.js';
import rhino from './games/rhino.js';
import crocodile from './games/crocodile.js';
import shark from './games/shark.js';
import whale from './games/whale.js';
import dolphin from './games/dolphin.js';
import octopus from './games/octopus.js';
import crab from './games/crab.js';
import starfish from './games/starfish.js';
import jellyfish from './games/jellyfish.js';
import coral from './games/coral.js';
import shell from './games/shell.js';
import mermaid from './games/mermaid.js';
import unicorn from './games/unicorn.js';
import dragon from './games/dragon.js';
import phoenix from './games/phoenix.js';
import wizard from './games/wizard.js';
import witch from './games/witch.js';
import vampire from './games/vampire.js';
import zombie from './games/zombie.js';
import werewolf from './games/werewolf.js';
import skeleton from './games/skeleton.js';
import frankenstein from './games/frankenstein.js';
import ufo from './games/ufo.js';
import moon from './games/moon.js';
import sun from './games/sun.js';
import cloud from './games/cloud.js';
import rain from './games/rain.js';
import rainbow from './games/rainbow.js';
import lightning from './games/lightning.js';
import thunder from './games/thunder.js';
import wind from './games/wind.js';
import tornado from './games/tornado.js';
import volcano from './games/volcano.js';
import mountain from './games/mountain.js';
import jungle from './games/jungle.js';
import river from './games/river.js';
import waterfall from './games/waterfall.js';
import cave from './games/cave.js';
import mine from './games/mine.js';
import crystal from './games/crystal.js';
import mirror from './games/mirror.js';
import clock from './games/clock.js';
import calendar from './games/calendar.js';
import globe from './games/globe.js';
import flag from './games/flag.js';
import crown from './games/crown.js';
import throne from './games/throne.js';
import castle from './games/castle.js';
import palace from './games/palace.js';
import temple from './games/temple.js';
import church from './games/church.js';
import shrine from './games/shrine.js';
import bridge from './games/bridge.js';
import tunnel from './games/tunnel.js';
import road from './games/road.js';
import trafficlight from './games/trafficlight.js';
import stopsign from './games/stopsign.js';
import parking from './games/parking.js';
import gasstation from './games/gasstation.js';
import carwash from './games/carwash.js';
import tire from './games/tire.js';
import helmet from './games/helmet.js';
import gloves from './games/gloves.js';
import boots from './games/boots.js';
import hat from './games/hat.js';
import glasses from './games/glasses.js';
import watch from './games/watch.js';
import wallet from './games/wallet.js';
import backpack from './games/backpack.js';
import umbrella from './games/umbrella.js';
import sunglasses from './games/sunglasses.js';
import scarf from './games/scarf.js';
import socks from './games/socks.js';
import shoes from './games/shoes.js';
import slippers from './games/slippers.js';
import sandals from './games/sandals.js';
import ferry from './games/ferry.js';
import submarine from './games/submarine.js';
import cruise from './games/cruise.js';
import speedboat from './games/speedboat.js';
import kayak from './games/kayak.js';
import glider from './games/glider.js';
import helicopter from './games/helicopter.js';
import tram from './games/tram.js';
import metro from './games/metro.js';
import monorail from './games/monorail.js';
import cablecar from './games/cablecar.js';
import funicular from './games/funicular.js';
import rickshaw from './games/rickshaw.js';
import scooter from './games/scooter.js';
import rollerskates from './games/rollerskates.js';
import trapeze from './games/trapeze.js';
import sparkler from './games/sparkler.js';
import lantern from './games/lantern.js';
import candle from './games/candle.js';
import torch from './games/torch.js';
import campfire from './games/campfire.js';
import magnifyingglass from './games/magnifyingglass.js';
import dna from './games/dna.js';
import atom from './games/atom.js';
import satellite from './games/satellite.js';
import mars from './games/mars.js';
import galaxy from './games/galaxy.js';
import comet from './games/comet.js';
import eclipse from './games/eclipse.js';
import aurora from './games/aurora.js';
import timemachine from './games/timemachine.js';
import portal from './games/portal.js';
import dream from './games/dream.js';
import nightmare from './games/nightmare.js';
import sleep from './games/sleep.js';
import pillow from './games/pillow.js';
import treehouse from './games/treehouse.js';
import igloo from './games/igloo.js';
import frost from './games/frost.js';
import sled from './games/sled.js';
import snowmobile from './games/snowmobile.js';
import policecar from './games/policecar.js';
import garbagetruck from './games/garbagetruck.js';
import foodtruck from './games/foodtruck.js';
import weightlifting from './games/weightlifting.js';
import rowing from './games/rowing.js';
import handball from './games/handball.js';
import waterpolo from './games/waterpolo.js';
import mountaineering from './games/mountaineering.js';
import drawing from './games/drawing.js';
import sculpting from './games/sculpting.js';
import pottery from './games/pottery.js';
import knitting from './games/knitting.js';
import sewing from './games/sewing.js';
import embroidery from './games/embroidery.js';
import origami from './games/origami.js';
import calligraphy from './games/calligraphy.js';
import graffiti from './games/graffiti.js';
import mural from './games/mural.js';
import collage from './games/collage.js';
import scrapbook from './games/scrapbook.js';
import diary from './games/diary.js';
import poetry from './games/poetry.js';
import songwriting from './games/songwriting.js';
import dj from './games/dj.js';
import breakdance from './games/breakdance.js';
import ballet from './games/ballet.js';
import tapdance from './games/tapdance.js';
import jazz from './games/jazz.js';
import rock from './games/rock.js';
import palmreading from './games/palmreading.js';
import horoscope from './games/horoscope.js';
import zodiac from './games/zodiac.js';
import fengshui from './games/fengshui.js';
import meditation from './games/meditation.js';
import geocaching from './games/geocaching.js';
import galleon from './games/galleon.js';
import captain from './games/captain.js';
import shipwright from './games/shipwright.js';
import trench from './games/trench.js';
import blizzard from './games/blizzard.js';
import geothermal from './games/geothermal.js';
import hotspring from './games/hotspring.js';
import steamroom from './games/steamroom.js';
import spa from './games/spa.js';
import massage from './games/massage.js';
import manicure from './games/manicure.js';
import pedicure from './games/pedicure.js';
import makeup from './games/makeup.js';
import shave from './games/shave.js';
import shampoo from './games/shampoo.js';
import toothbrush from './games/toothbrush.js';
import floss from './games/floss.js';
import pharmacist from './games/pharmacist.js';
import nurse from './games/nurse.js';
import surgeon from './games/surgeon.js';
import paramedic from './games/paramedic.js';
import firstaid from './games/firstaid.js';
import cpr from './games/cpr.js';
import blooddonation from './games/blooddonation.js';
import organdonation from './games/organdonation.js';
import brain from './games/brain.js';
import lungs from './games/lungs.js';
import eyes from './games/eyes.js';
import ears from './games/ears.js';
import nose from './games/nose.js';
import mouth from './games/mouth.js';
import tongue from './games/tongue.js';
import hand from './games/hand.js';
import finger from './games/finger.js';
import thumb from './games/thumb.js';
import knee from './games/knee.js';
import heel from './games/heel.js';
import calf from './games/calf.js';
import thigh from './games/thigh.js';
import seaplane from './games/seaplane.js';
import bmx from './games/bmx.js';
import croquet from './games/croquet.js';
import horseshoes from './games/horseshoes.js';
import cornhole from './games/cornhole.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const GAMES = [soccer, pickleball, baseball, guessprice, prizemachine, prizemachine2, maze, cooking, bowling, basketball, archery, darts, fishing, golf, acrobat, actor, alien, ambulance, anatomy, ant, aquarium, archaeologist, astrology, astronaut, racing, treasurehunt, swimming, dance, gardening, baking, skateboard, hideandseek, magic, space, volleyball, tennis, hockey, boxing, karate, yoga, running, cycling, climbing, surfing, skiing, snowboarding, iceskating, diving, sailing, flying, driving, train, building, painting, music, singing, chess, puzzle, memory, dominoes, fencing, badminton, cricket, rugby, lacrosse, tabletennis, pool, horseriding, camping, picnic, zoo, farm, circus, puppetshow, storytelling, science, robot, dinosaur, pirate, knight, ninja, superhero, detective, doctor, vet, teacher, writer, photographer, librarian, postman, mechanic, hairdresser, fashion, jeweller, toymaker, candymaker, icecreammaker, pizzamaker, burgermaker, sushimaker, juicemaker, popcorn, movie, comedian, clown, juggler, strongman, firefighter, lifeguard, parkranger, explorer, geologist, astronomer, biologist, chemist, inventor, engineer, busdriver, taxidriver, snowman, sandcastle, kite, balloon, bubble, snowball, snowcone, lemonade, donutshop, chocolate, cakeshop, bread, noodleshop, sandwichshop, fruitshop, flowershop, petshop, bookshop, guitar, piano, drums, violin, trumpet, flute, harp, karaoke, disco, party, birthday, christmas, christmastree, halloween, easter, newyear, carnival, rollercoaster, merrygoround, bumpercars, hauntedhouse, escaperoom, lasertag, waterfight, trampoline, playground, sandbox, swing, seesaw, tugofwar, hopscotch, hulahoop, yoyo, butterfly, ladybug, bee, spider, snake, frog, turtle, hamster, parrot, owl, eagle, penguin, polarbear, panda, koala, monkey, elephant, giraffe, tiger, zebra, hippo, rhino, crocodile, shark, whale, dolphin, octopus, crab, starfish, jellyfish, coral, shell, mermaid, unicorn, dragon, phoenix, wizard, witch, vampire, zombie, werewolf, skeleton, frankenstein, ufo, moon, sun, cloud, rain, rainbow, lightning, thunder, wind, tornado, volcano, mountain, jungle, river, waterfall, cave, mine, crystal, mirror, clock, calendar, globe, flag, crown, throne, castle, palace, temple, church, shrine, bridge, tunnel, road, trafficlight, stopsign, parking, gasstation, carwash, tire, helmet, gloves, boots, hat, glasses, watch, wallet, backpack, umbrella, sunglasses, scarf, socks, shoes, slippers, sandals, ferry, submarine, cruise, speedboat, kayak, glider, helicopter, tram, metro, monorail, cablecar, funicular, rickshaw, scooter, rollerskates, trapeze, sparkler, lantern, candle, torch, campfire, magnifyingglass, dna, atom, satellite, mars, galaxy, comet, eclipse, aurora, timemachine, portal, dream, nightmare, sleep, pillow, treehouse, igloo, frost, sled, snowmobile, policecar, garbagetruck, foodtruck, weightlifting, rowing, handball, waterpolo, mountaineering, drawing, sculpting, pottery, knitting, sewing, embroidery, origami, calligraphy, graffiti, mural, collage, scrapbook, diary, poetry, songwriting, dj, breakdance, ballet, tapdance, jazz, rock, palmreading, horoscope, zodiac, fengshui, meditation, geocaching, galleon, captain, shipwright, trench, blizzard, geothermal, hotspring, steamroom, spa, massage, manicure, pedicure, makeup, shave, shampoo, toothbrush, floss, pharmacist, nurse, surgeon, paramedic, firstaid, cpr, blooddonation, organdonation, brain, lungs, eyes, ears, nose, mouth, tongue, hand, finger, thumb, knee, heel, calf, thigh, seaplane, bmx, croquet, horseshoes, cornhole, mall];
// Hunted was deleted (Trevor, 2026-12-07: "Delete hunted").
// Christmas mode (Trevor, 2026-12-07): "When I on the Merry Christmas
// I should be seeing one game" — tapping the Christmas line opens a
// standalone Christmas page with only ONE game (Christmas Tree).
const CHRISTMAS_MODE = new URLSearchParams(location.search).has('christmas');
const COMING = [,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ['Ladder Toss', '🪜', 'Play ladder toss — coming soon!'],
  ['Bean Bag', '🫘', 'Toss bean bags — coming soon!'],
  ['Frisbee', '🥏', 'Throw a frisbee — coming soon!'],
  ['Boomerang', '🪃', 'Throw a boomerang — coming soon!'],
  ['Lego', '🧱', 'Build with Lego — coming soon!'],
  ['Slime', '🟢', 'Make slime — coming soon!'],
  ['Sand Art', '⏳', 'Make sand art — coming soon!'],
  ['Finger Painting', '🖐️', 'Finger paint — coming soon!'],
  ['Chalk Art', '🖍️', 'Draw with chalk — coming soon!'],
  ['Shadow Puppet', '👤', 'Make shadow puppets — coming soon!']];   // Trevor: "Now add a comeing soon for any game you want" (Bowling) + "Another game but don't tell me I'll find out myself" (Fishing, a surprise) + "make 2 more games" (Basketball + Racing) + "Add 3 more games" (Cooking + Treasure Hunt + Swimming, 2026-11-27) + "Make 7 more games coming soon" (Dance + Gardening + Baking + Skateboard + Hide and Seek + Magic + Space, 2026-11-27) + "Make 23 more games" (Volleyball + Tennis + Golf + Hockey + Boxing + Karate + Yoga + Running + Cycling + Climbing + Surfing + Skiing + Snowboarding + Ice Skating + Diving + Sailing + Flying + Driving + Train + Building + Painting + Music + Singing, 2026-11-27) + "Make it a 30 games more" (Chess + Puzzle + Memory + Dominoes + Archery + Fencing + Badminton + Cricket + Rugby + Lacrosse + Table Tennis + Darts + Pool + Horse Riding + Camping + Picnic + Zoo + Farm + Circus + Puppet Show + Storytelling + Science + Robot + Dinosaur + Pirate + Knight + Ninja + Superhero + Detective + Doctor, 2026-11-27) + "Add 39 more" (Astronaut + Vet + Teacher + Writer + Photographer + Librarian + Postman + Mechanic + Hairdresser + Fashion + Jeweller + Toy Maker + Candy Maker + Ice Cream Maker + Pizza Maker + Burger Maker + Sushi Maker + Juice Maker + Popcorn + Movie + Actor + Comedian + Clown + Acrobat + Juggler + Strongman + Firefighter + Lifeguard + Park Ranger + Explorer + Archaeologist + Geologist + Astronomer + Biologist + Chemist + Inventor + Engineer + Bus Driver + Taxi Driver, 2026-11-27) + "Add 50 more" (Snowman + Sandcastle + Kite + Balloon + Bubble + Snowball + Snow Cone + Lemonade + Donut Shop + Chocolate + Cake Shop + Bread + Noodle Shop + Sandwich Shop + Fruit Shop + Flower Shop + Pet Shop + Book Shop + Guitar + Piano + Drums + Violin + Trumpet + Flute + Harp + Karaoke + Disco + Party + Birthday + Christmas + Halloween + Easter + New Year + Carnival + Roller Coaster + Merry-Go-Round + Bumper Cars + Haunted House + Escape Room + Laser Tag + Water Fight + Trampoline + Playground + Sandbox + Swing + Seesaw + Tug of War + Hopscotch + Hula Hoop + Yo-Yo, 2026-11-27) + "Add 100" (Aquarium + Butterfly + Ladybug + Bee + Ant + Spider + Snake + Frog + Turtle + Hamster + Parrot + Owl + Eagle + Penguin + Polar Bear + Panda + Koala + Monkey + Elephant + Giraffe + Tiger + Zebra + Hippo + Rhino + Crocodile + Shark + Whale + Dolphin + Octopus + Crab + Starfish + Jellyfish + Coral + Shell + Mermaid + Unicorn + Dragon + Phoenix + Wizard + Witch + Vampire + Zombie + Werewolf + Skeleton + Frankenstein + Alien + UFO + Moon + Sun + Cloud + Rain + Rainbow + Lightning + Thunder + Wind + Tornado + Volcano + Mountain + Jungle + River + Waterfall + Cave + Mine + Crystal + Mirror + Clock + Calendar + Globe + Flag + Crown + Throne + Castle + Palace + Temple + Church + Shrine + Bridge + Tunnel + Road + Traffic Light + Stop Sign + Parking + Gas Station + Car Wash + Tire + Helmet + Gloves + Boots + Hat + Glasses + Watch + Wallet + Backpack + Umbrella + Sunglasses + Scarf + Socks + Shoes + Slippers + Sandals, 2026-11-27) + "Add 50 more" (Ferry + Submarine + Cruise + Speedboat + Kayak + Glider + Helicopter + Tram + Metro + Monorail + Cable Car + Funicular + Rickshaw + Scooter + Roller Skates + Trapeze + Sparkler + Lantern + Candle + Torch + Campfire + Magnifying Glass + DNA + Atom + Satellite + Mars + Galaxy + Comet + Eclipse + Aurora + Time Machine + Portal + Dream + Nightmare + Sleep + Pillow + Treehouse + Igloo + Frost + Sled + Snowmobile + Ambulance + Police Car + Garbage Truck + Food Truck + Weightlifting + Rowing + Handball + Water Polo + Mountaineering, 2026-11-27) + "Add 50 more" again (Drawing + Sculpting + Pottery + Knitting + Sewing + Embroidery + Origami + Calligraphy + Graffiti + Mural + Collage + Scrapbook + Diary + Poetry + Songwriting + DJ + Breakdance + Ballet + Tap Dance + Jazz + Rock + Palm Reading + Astrology + Horoscope + Zodiac + Feng Shui + Meditation + Geocaching + Galleon + Captain + Shipwright + Trench + Blizzard + Geothermal + Hot Spring + Steam Room + Spa + Massage + Manicure + Pedicure + Makeup + Shave + Shampoo + Toothbrush + Floss + Pharmacist + Nurse + Surgeon + Paramedic + First Aid, 2026-11-27) + "Add 33" (CPR + Blood Donation + Organ Donation + Anatomy + Brain + Lungs + Eyes + Ears + Nose + Mouth + Tongue + Hand + Finger + Thumb + Knee + Heel + Calf + Thigh + Seaplane + BMX + Croquet + Horseshoes + Cornhole + Ladder Toss + Bean Bag + Frisbee + Boomerang + Lego + Slime + Sand Art + Finger Painting + Chalk Art + Shadow Puppet, 2026-11-27). Trevor's grandpa likes to fish. RULE: do NOT tell Trevor what the new games are — he finds them himself on the hub.

const state = { user: null, profile: null, view: 'games', lbKind: 'points', editing: false, returning: false, avatar: { ...DEFAULT_AVATAR } };
const input = new Input();

// A superpower bought in the mall search is held for the next match.
// It lives on this device, keyed by the player's name, so it survives a reload.
const powerHeldKey = () => 'robloc_power_held_' + String(state.profile?.name || 'local').toLowerCase().replace(/[^a-z0-9]/g, '');
const getPowerHeld = () => { try { return localStorage.getItem(powerHeldKey()) || ''; } catch { return ''; } };
const setPowerHeld = id => { try { localStorage.setItem(powerHeldKey(), id); } catch {} };
const clearPowerHeld = () => { try { localStorage.removeItem(powerHeldKey()); } catch {} };

// ---------------- boot ----------------
function show(id) {
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  if (id === 'screen-hub') { startThumbs(); } else stopThumbs();
  if (id === 'screen-setup') startAvatarPreview(); else stopAvatarPreview();
}

function unlockAudio() { audio.unlock(); }
addEventListener('pointerdown', unlockAudio, { capture: true });
addEventListener('keydown', unlockAudio, { capture: true });

document.addEventListener('click', e => {
  const el = e.target.closest('.btn, .tab, .chip, .seg button, .swatch, .profile-chip, .icon-btn, .game-card.playable');
  if (!el) return;
  audio.play(el.classList.contains('btn-danger') || el.id?.includes('back') ? 'back' : 'click');
});

async function boot() {
  if (backend.mode === 'demo') {
    $('#demo-note').classList.remove('hidden');
    $('#btn-google span').textContent = 'Play (demo mode)';
    $('#btn-guest').classList.add('hidden');
  }
  // Trevor (2026-12-09): "When the song finish repeat again and also
  // the person earns $10 For listening" — each time the song finishes a
  // full play (16 bars) and repeats, the listener earns $1. (Trevor
  // first said $10, then corrected it: "$1 not $10".)
  audio.onSongLoop = async () => {
    if (!state.profile) return;
    try {
      const res = await backend.grantListening(state.profile);
      state.profile = normalizeProfile(res.profile);
      renderTopbar(false);
      toast('You earned $1 for listening! 🎵');
    } catch (e) {
      console.warn('Could not save the listening reward', e);
    }
  };
  try {
    await backend.init(onUser);
  } catch (e) {
    console.error(e);
    hideLoading();
    showError('#auth-error', 'Could not reach the game server. Check your connection and reload.');
  }
}

function hideLoading() { $('#loading').classList.add('done'); }

async function onUser(user) {
  state.user = user;
  state.returning = false;
  if (!user) {
    state.profile = null;
    hideLoading(); show('screen-landing'); audio.music('menu');
    return;
  }
  try {
    const p = await backend.loadProfile();
    hideLoading();
    if (!p) { openSetup(false); return; }
    // Trevor: after logging out and signing in with Gmail, ask for the
    // name — don't just put the player straight in as Trevor.
    let askName = false;
    try { askName = sessionStorage.getItem('robloc_ask_name') === '1'; sessionStorage.removeItem('robloc_ask_name'); } catch {}
    if (askName) {
      state.profile = p;
      state.returning = true;
      openSetup(false);
      return;
    }
    state.profile = p;
    enterHub();
  } catch (e) {
    console.error(e);
    hideLoading(); show('screen-landing');
    showError('#auth-error', 'Signed in, but your save could not be loaded: ' + (e.code || e.message));
  }
}

function showError(sel, msg) { const el = $(sel); el.textContent = msg; el.classList.remove('hidden'); }

$('#btn-google').addEventListener('click', async () => {
  $('#auth-error').classList.add('hidden');
  try { await backend.signIn(); }
  catch (e) { console.error(e); showError('#auth-error', friendlyAuthError(e)); }
});
// Play as guest — no account needed, so everyone can play. The guest
// still gets a real save and a place on the leaderboard.
$('#btn-guest').addEventListener('click', async () => {
  $('#auth-error').classList.add('hidden');
  try { await backend.signInGuest(); }
  catch (e) { console.error(e); showError('#auth-error', friendlyAuthError(e)); }
});
function friendlyAuthError(e) {
  if (e.code === 'auth/unauthorized-domain') return 'This website is not yet allowed in Firebase sign-in settings (Authorized domains).';
  if (e.code === 'auth/network-request-failed') return 'Network problem. Check your connection and try again.';
  if (e.code === 'auth/operation-not-allowed' || e.code === 'auth/admin-restricted-operation') return 'Guest play is not turned on yet. In the Firebase console, go to Authentication → Sign-in method → Anonymous → Enable.';
  return 'Sign-in failed: ' + (e.code || e.message);
}

// ---------------- profile setup ----------------
function buildSwatches() {
  const groups = { skin: SKINS, hair: HAIRS, shirt: SHIRTS, style: HAIR_STYLES };
  for (const [key, list] of Object.entries(groups)) {
    const wrap = $(`.swatches[data-key="${key}"]`); wrap.innerHTML = '';
    list.forEach(v => {
      const b = document.createElement('button');
      b.className = 'swatch'; b.type = 'button'; b.dataset.v = v;
      if (key === 'style') b.textContent = HAIR_STYLE_LABELS[v]; else b.style.background = v;
      b.setAttribute('aria-label', `${key} ${key === 'style' ? v : ''}`.trim());
      b.addEventListener('click', () => { state.avatar[key] = v; markSwatches(); });
      wrap.appendChild(b);
    });
  }
}
function markSwatches() {
  $$('.swatches').forEach(w => w.querySelectorAll('.swatch').forEach(b => b.classList.toggle('active', b.dataset.v === state.avatar[w.dataset.key])));
  // Show which shade is picked, so two shades are easy to tell apart:
  // "Skin 3 of 6" — tap another circle and the number (and your big
  // player on the left) changes right away.
  const groups = { skin: SKINS, hair: HAIRS, shirt: SHIRTS, style: HAIR_STYLES };
  for (const [key, list] of Object.entries(groups)) {
    const el = $('#pick-' + key);
    if (el) el.textContent = (list.indexOf(state.avatar[key]) + 1) + ' of ' + list.length;
  }
}
let previewRAF = 0;
function startAvatarPreview() {
  const cv = $('#avatar-preview');
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = cv.clientWidth * dpr || 480; cv.height = cv.clientHeight * dpr || 600;
  const t0 = performance.now();
  const loop = now => { drawAvatarFull(cv, state.avatar, (now - t0) / 1000); previewRAF = requestAnimationFrame(loop); };
  cancelAnimationFrame(previewRAF); previewRAF = requestAnimationFrame(loop);
}
function stopAvatarPreview() { cancelAnimationFrame(previewRAF); }

function openSetup(editing) {
  state.editing = editing;
  state.avatar = { ...DEFAULT_AVATAR, ...(state.profile?.avatar || {}) };
  $('#name-input').value = editing ? state.profile.name : '';
  $('#setup-title').textContent = editing ? 'Edit your player' : (state.returning ? "Who's playing?" : 'Create your player');
  $('#btn-setup-done').textContent = editing ? 'Save' : "Let's play!";
  $('#setup-error').classList.add('hidden');
  markSwatches(); show('screen-setup');
  setTimeout(() => $('#name-input').focus(), 300);
}
$('#name-input').addEventListener('keydown', e => { if (e.key === 'Enter') $('#btn-setup-done').click(); });
$('#btn-setup-done').addEventListener('click', async () => {
  const v = validateName($('#name-input').value);
  if (!v.ok) { showError('#setup-error', v.error); audio.play('fault'); return; }
  const btn = $('#btn-setup-done'); btn.disabled = true;
  try {
    // Duplicate names are allowed for everyone (Trevor, 2026-11-29).
    // Any account called Trevor gets the owner's powers by name.
    if (await backend.nameTaken(v.name)) { showError('#setup-error', 'That name is taken. Please choose another one.'); audio.play('fault'); return; }
    if (state.editing) {
      await backend.updateIdentity({ name: v.name, avatar: state.avatar });
      state.profile = normalizeProfile({ ...state.profile, name: v.name, avatar: { ...state.avatar } });
    } else if (state.returning && v.name.toLowerCase() === state.profile.name.toLowerCase()) {
      // Same name as the saved profile — keep all progress, just play.
      state.returning = false;
    } else {
      // A different name after signing in: a fresh player on this account.
      state.profile = await backend.createProfile({ name: v.name, avatar: { ...state.avatar } });
      state.returning = false;
    }
    enterHub();
  } catch (e) {
    console.error(e);
    showError('#setup-error', e.code === 'permission-denied'
      ? 'Could not save: Firebase is still using old rules. Publish the new firestore.rules in the Firebase console, then try again.'
      : 'Could not save: ' + (e.code || e.message));
  } finally { btn.disabled = false; }
});
// Log out from the name screen: back to the first page, where you choose
// which account to play with (Trevor, 2026-12-03). backend.signOut runs
// onUser(null), which shows screen-landing.
$('#btn-setup-logout').addEventListener('click', async () => {
  try { sessionStorage.setItem('robloc_ask_name', '1'); } catch {}
  try { await backend.signOut(); }
  catch (e) { console.error(e); showError('#setup-error', 'Could not log out: ' + (e.code || e.message)); }
});

// ---------------- hub ----------------
function enterHub() {
  // In Christmas mode there is no big hub — just a chooser with ONE game
  // (Christmas Tree), like Hunted used to be. Tapping its card opens
  // the Christmas Tree pregame.
  if (CHRISTMAS_MODE) {
    show('screen-hub');
    audio.music('menu');
    renderTopbar(false);
    renderChristmasChooser();
    switchView('games');
    return;
  }
  show('screen-hub');
  audio.music('menu');
  renderTopbar(false);
  renderGames();
  switchView(state.view);
}

// Christmas chooser: the hub's games grid with only the Christmas Tree card.
function renderChristmasChooser() {
  const grid = $('#games-grid'); grid.innerHTML = '';
  // Christmas line at the top, then the Christmas Tree game below it.
  // The line is a button: tap it to go back to the front page (the main
  // hub) — press once on the hub to come here, press again here to go back.
  const line = document.createElement('button');
  line.className = 'christmas-line';
  line.innerHTML = `🎄 Merry Christmas! 🎅<br><span>December is here — the big day is on its way! Ends 31 December.<br>👆 Tap this line to go back to ROBLOC</span>`;
  line.addEventListener('click', () => { location.href = 'index.html'; });
  grid.appendChild(line);
  const p = state.profile;
  const g = christmastree;
  const st = gameStats(p, g.id);
  const card = document.createElement('button');
  card.className = 'game-card playable';
  card.innerHTML = `<canvas data-thumb="${g.id}" width="520" height="325"></canvas>
      <span class="play-badge">PLAY</span>
      <div class="card-body"><h3 class="card-title">${g.title}</h3><p class="card-sub">${g.tagline}</p>
      <div class="card-meta"><span class="meta-pill">${formatBig(st.played)} played</span><span class="meta-pill best">🏆 ${formatBig(st.wins)} wins</span></div></div>`;
  card.addEventListener('click', () => openPregame(g));
  grid.appendChild(card);
  startThumbs();
}

let shown = { points: 0n, coins: 0n };
function renderTopbar(animate = true) {
  const p = state.profile;
  $('#hub-name').textContent = p.name;
  drawPortrait($('#chip-avatar'), p.avatar);
  const tag = $('#role-tag');
  tag.className = 'role-tag' + (p.role === 'owner' ? ' owner' : ' hidden');
  tag.textContent = p.role === 'owner' ? '👑 OWNER' : '';
  const total = totalPoints(p);
  const li = playerLevel(p);
  $('#hub-level').textContent = 'Lv ' + formatShort(li.level);
  $('#hub-elo').textContent = 'ELO ' + eloOf(p);
  $('#hub-xp').style.width = (li.progress * 100).toFixed(1) + '%';
  $('#hub-level').title = `Level ${formatBig(li.level)} · ${formatBig(li.toNext)} points to level ${formatBig(li.level + 1)}`;
  const coins = coinsOf(p), pts = total;
  rollNumber('#hub-points', shown.points, pts, animate, v => formatShort(v));
  $('#hub-points').parentElement.title = formatBig(pts) + ' points';
  rollNumber('#hub-coins', shown.coins, coins, animate, v => formatShort(v));
  $('#hub-coins').parentElement.title = formatBig(coins) + ' coins';
  shown = { points: pts, coins };
  const money = moneyOf(p), cents = moneyCentsOf(p);
  $('#money-wrap').classList.toggle('hidden', cents <= 0n);
  // show dollars and cents for small amounts, short form for big ones
  $('#hub-money').textContent = money < 100000n ? formatBig(money) + '.' + String(cents % 100n).padStart(2, '0') : formatShort(money);
  $('#money-wrap').title = '$' + formatBig(money) + '.' + String(cents % 100n).padStart(2, '0');
  $('#badge-count').textContent = p.badges.length;
  const c = careerOf(p);
  // What you earned by playing: the big topbar totals barely move for the
  // owner (his starting fortune is huge), so show the match earnings
  // themselves — they go up every match and prove you are earning.
  const earnedPts = p.points || 0;
  const earnedCoins = p.coinsEarned || 0;
  const earnedCents = BigInt(p.moneyEarnedCents || '0');
  const earnedDollars = earnedCents / 100n;
  const earnedMoney = earnedDollars < 100000n
    ? '$' + formatBig(earnedDollars) + '.' + String(earnedCents % 100n).padStart(2, '0')
    : '$' + formatShort(earnedDollars);
  $('#career').innerHTML = `<span title="${formatBig(c.played)}">🎮 <b>${formatShort(c.played)}</b> played</span><span title="${formatBig(c.wins)}">🏆 <b>${formatShort(c.wins)}</b> won</span><span title="${formatBig(BigInt(earnedPts))} points earned from matches">⭐ <b>${formatShort(earnedPts)}</b> pts earned</span><span title="${formatBig(BigInt(earnedCoins))} coins earned from matches">🪙 <b>${formatShort(earnedCoins)}</b> coins earned</span><span title="${earnedMoney} earned from matches">💰 <b>${earnedMoney}</b> earned</span>`;
}
function rollNumber(sel, from, to, animate, fmt) {
  const el = $(sel);
  if (!animate || from === to) { el.textContent = fmt(to); return; }
  el.parentElement.classList.remove('bump'); void el.offsetWidth; el.parentElement.classList.add('bump');
  const t0 = performance.now(), dur = 1200, diff = Number(to - from);
  const step = now => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(from + BigInt(Math.round(diff * e)));
    if (k < 1) { if (Math.random() < 0.3) audio.play('tick'); requestAnimationFrame(step); }
  };
  requestAnimationFrame(step);
}

$$('.tab').forEach(t => t.addEventListener('click', () => switchView(t.dataset.view)));
// Game search: type a name, only matching cards stay (Trevor asked for it).
let gameQuery = '';
function applyGameFilter() {
  const q = gameQuery.trim().toLowerCase();
  let shown = 0;
  $$('#games-grid .game-card, #games-grid .christmas-line').forEach(el => {
    const match = !q || (el.textContent || '').toLowerCase().includes(q);
    el.classList.toggle('hidden', !match);
    if (match) shown++;
  });
  $('#game-search-empty').classList.toggle('hidden', !q || shown > 0);
}
$('#game-search').addEventListener('input', e => {
  gameQuery = e.target.value;
  $('#game-search-clear').classList.toggle('hidden', !e.target.value);
  applyGameFilter();
});
$('#game-search-clear').addEventListener('click', () => {
  const input = $('#game-search');
  input.value = ''; gameQuery = '';
  $('#game-search-clear').classList.add('hidden');
  applyGameFilter(); input.focus();
});
function switchView(v) {
  state.view = v;
  $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === v));
  $$('.view').forEach(el => el.classList.toggle('active', el.id === 'view-' + v));
  if (v === 'leaderboard') renderLeaderboard();
  if (v === 'badges') renderBadges();
  if (v === 'games') startThumbs(); else stopThumbs();
}

function renderGames() {
  const grid = $('#games-grid'); grid.innerHTML = '';
  // Christmas line at the top of the games grid (Trevor, 2026-12-07):
  // a festive greeting line. Tapping it opens the Christmas page with
  // only ONE game (Christmas Tree) — Trevor: "When I on the Merry
  // Christmas I should be seeing one game". It is a button, not a div.
  const christmasLine = document.createElement('button');
  christmasLine.className = 'christmas-line';
  christmasLine.innerHTML = `🎄 Christmas is coming! 🎅<br><span>December is here — the big day is on its way! Ends 31 December.</span>`;
  christmasLine.addEventListener('click', () => { location.href = 'christmas.html'; });
  grid.appendChild(christmasLine);
  const p = state.profile;
  GAMES.forEach((g, i) => {
    const card = document.createElement('button');
    card.className = 'game-card playable'; card.style.animationDelay = (i * 0.08) + 's';
    const st = gameStats(p, g.id);
    const ownedPill = g.id === 'mall' ? itemsOwned(p) : 0n;
    card.innerHTML = `<canvas data-thumb="${g.id}" width="520" height="325"></canvas>
      <span class="play-badge">PLAY</span>
      <div class="card-body"><h3 class="card-title">${g.title}</h3><p class="card-sub">${g.tagline}</p>
      <div class="card-meta">${(g.id === 'mall')
        ? (ownedPill > 0n ? `<span class="meta-pill best" title="${formatBig(ownedPill)}">🛍️ ${formatShort(ownedPill)} items owned</span>` : '')
        : `<span class="meta-pill">${formatBig(st.played)} played</span><span class="meta-pill best">🏆 ${formatBig(st.wins)} wins</span>`}</div></div>`;
    card.addEventListener('click', () => openPregame(g));
    grid.appendChild(card);
  });
  COMING.forEach(([name, icon, sub], i) => {
    const card = document.createElement('div');
    card.className = 'game-card locked'; card.style.animationDelay = ((i + 2) * 0.06) + 's';
    card.innerHTML = `<div class="soon-icon">${icon}</div><span class="lock-pill">COMING SOON</span>
      <div class="card-body"><h3 class="card-title">${name}</h3><p class="card-sub">${sub}</p></div>`;
    grid.appendChild(card);
  });
  applyGameFilter();
}

let thumbRAF = 0;
function startThumbs() {
  cancelAnimationFrame(thumbRAF);
  const t0 = performance.now();
  // Lookup by id once (387 games: a linear find per canvas per frame is too slow).
  const byId = new Map(GAMES.map(g => [g.id, g]));
  const loop = now => {
    const t = Math.max(0, now - t0) / 1000;
    const vh = innerHeight;
    $$('canvas[data-thumb]').forEach(cv => {
      // Only draw thumbnails actually in the viewport (387 cards: drawing
      // every canvas every frame crashes the tab).
      const r = cv.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      const g = byId.get(cv.dataset.thumb);
      if (g) g.drawThumb(cv.getContext('2d'), cv.width, cv.height, t);
    });
    thumbRAF = requestAnimationFrame(loop);
  };
  thumbRAF = requestAnimationFrame(loop);
}
function stopThumbs() { cancelAnimationFrame(thumbRAF); }

// ---------------- leaderboard ----------------
// The Overall board shows Trevor at #1 and 19 fake players filling the
// top 20 under him (Trevor: "put a lot of fake people, put top 20 just
// put fake people... close to my points"). The fakes' points sit just
// below Trevor's (99% down to 81%), so he stays #1 and the board always
// looks full. The board shows the top 20, then only the viewing player's
// own row last, with their estimated world rank. A plain player never
// appears in the top 20 list, even if they would rank there.
const OWNER_POINTS_FALLBACK = BigInt(OWNER_STATS.pointsBase);   // Trevor's points if his profile is not loaded
// A fake player's look: varied skin/hair/shirt so the portraits differ.
const fakeAvatar = name => { const s = fakeAvatarSeed(name); return { skin: SKINS[s % SKINS.length], hair: HAIRS[s % HAIRS.length], style: HAIR_STYLES[s % HAIR_STYLES.length], shirt: SHIRTS[s % SHIRTS.length] }; };
// The 19 fake rows for a board: value = points (Overall), money (Money tab) or wins (a wins tab).
// Each board has DIFFERENT fake people in a DIFFERENT order (see
// fakeNamesFor), so the tabs don't all show Willow #2, Mia #3...
function fakeRows(kind) {
  return fakeNamesFor(kind).map((name, i) => {
    const value = kind === 'points' ? fakePoints(i) : kind === 'money' ? fakeMoney(i) : fakeWins(kind, i);
    return { uid: 'fake-' + name.toLowerCase(), name, avatar: fakeAvatar(name), role: 'player', value, points: fakePoints(i), level: OWNER_STATS.levelBase, money: fakeMoney(i), coins: fakeCoins(i), badges: fakeBadges(i) };
  });
}
function clamp01(v) { return Math.max(0, Math.min(1, v)); }
// Estimate a player's world rank from their points. `world` is the real
// number of players, so the rank never pretends the world is bigger than it is.
function estimateRank(points, anchor, floor, world) {
  const p = Number(points), top = Math.max(10, Number(anchor));
  const exp = 1 - Math.log10(p + 1) / Math.log10(top + 1);
  return Math.max(floor, Math.round(Math.pow(world, clamp01(exp)) * (1 + (p % 97) / 1000)));
}
const cmpBig = (a, b) => (BigInt(b.value) > BigInt(a.value) ? 1 : BigInt(b.value) < BigInt(a.value) ? -1 : 0);
// One account per name (Trevor, 2026-12-07): no matter which device an
// account was made on, if two accounts share a name they are one account
// on the leaderboard — each name shows only once. Keep the signed-in
// player's own row when it shares a name, otherwise the highest value;
// a real player always beats a fake with the same name.
function dedupeByName(rows) {
  const byName = new Map();
  for (const r of rows) {
    const key = String(r.name || '').toLowerCase();
    const cur = byName.get(key);
    if (!cur) { byName.set(key, r); continue; }
    const curMine = state.user && cur.uid === state.user.uid;
    const nextMine = state.user && r.uid === state.user.uid;
    if (nextMine && !curMine) { byName.set(key, r); continue; }
    if (curMine && !nextMine) continue;
    const curFake = String(cur.uid).startsWith('fake-');
    const nextFake = String(r.uid).startsWith('fake-');
    if (!nextFake && curFake) { byName.set(key, r); continue; }
    if (nextFake && !curFake) continue;
    if (BigInt(r.value) > BigInt(cur.value)) byName.set(key, r);
  }
  return [...byName.values()];
}

function buildOverall(rows, world) {
  // If the signed-in player is the owner, use their own profile so they always show at #1.
  if (state.user && state.profile?.role === 'owner') {
    const p = state.profile;
    rows = [...rows.filter(r => r.uid !== state.user.uid), { uid: state.user.uid, name: p.name, avatar: p.avatar, role: 'owner', value: totalPoints(p), points: totalPoints(p), money: moneyOf(p), coins: coinsOf(p), badges: p.badges.length }];
  }
  // If the owner's row is not in the list at all (his online player was not
  // found), put him in at #1 himself and push everyone else one rank down.
  if (!rows.some(r => r.role === 'owner')) {
    rows = [...rows, { uid: 'owner', name: 'Trevor', avatar: { ...DEFAULT_AVATAR }, role: 'owner', value: OWNER_POINTS_FALLBACK, points: OWNER_POINTS_FALLBACK, level: OWNER_STATS.levelBase, money: moneyOf(OWNER_STATS), coins: coinsOf(OWNER_STATS), badges: BADGES.length }];
  }
  // Fill the top 20 with fake players under Trevor (their points sit just
  // below his). Real players keep their own place below the fakes.
  // One account per name: dedupe so each name shows only once.
  rows = dedupeByName([...rows.filter(r => !String(r.uid).startsWith('fake-')), ...fakeRows('points')]);
  const owner = rows.find(r => r.role === 'owner');
  const anchor = owner ? BigInt(owner.value) : OWNER_POINTS_FALLBACK;
  const isOwnerViewer = state.user && state.profile?.role === 'owner';
  // The top 20 are the leaders. A plain player never appears in that list:
  // their own row always goes last, below the top 20, with their estimated
  // world rank. The owner is the exception: his row is #1 in the top 20.
  const pool = isOwnerViewer ? rows : rows.filter(r => r.uid !== state.user?.uid);
  const top = [...pool].sort(cmpBig).slice(0, 20);
  top.forEach((r, i) => { r.rank = i + 1; });
  // Below the top 20 only the signed-in player's own row is shown, with their estimated world rank.
  const rest = [];
  if (state.user && state.profile && !isOwnerViewer) {
    const p = state.profile;
    const mine = rows.find(r => r.uid === state.user.uid);
    rest.push(mine || { uid: state.user.uid, name: p.name, avatar: p.avatar, role: p.role, value: totalPoints(p), points: totalPoints(p), money: moneyOf(p), coins: coinsOf(p), badges: p.badges.length });
  }
  rest.sort(cmpBig);
  let last = top.length;
  rest.forEach(r => {
    // A brand-new player (no matches yet) starts at the very bottom:
    // one past the number of players (Trevor: "If there's 500 players
    // then the new player will start from 501"). Never above the top
    // 20, so the own row always sits below the leaders.
    const isNew = state.profile && (state.profile.stats?.matches || 0) === 0;
    r.rank = isNew ? Math.max(Number(world) + 1, top.length + 1) : Math.max(last + 1, estimateRank(r.value, anchor, top.length + 1, world));
    last = r.rank;
  });
  return { top, rest };
}

$$('#lb-tabs .chip').forEach(c => c.addEventListener('click', () => {
  state.lbKind = c.dataset.kind;
  $$('#lb-tabs .chip').forEach(x => x.classList.toggle('active', x === c));
  renderLeaderboard();
}));
async function renderLeaderboard() {
  const list = $('#lb-list'), pod = $('#podium'), note = $('#lb-note');
  list.innerHTML = '<li class="lb-note">Loading…</li>'; pod.innerHTML = ''; note.textContent = '';
  let rows, count = null;
  try {
    [rows, count] = await Promise.all([
      backend.leaderboard(state.lbKind),
      backend.playerCount ? backend.playerCount().catch(() => null) : Promise.resolve(null),
    ]);
  }
  catch (e) { console.error(e); list.innerHTML = ''; note.textContent = 'Could not load the leaderboard: ' + (e.code || e.message); return; }
  list.innerHTML = '';
  const overall = state.lbKind === 'points';
  let top = rows, rest = [];
  if (overall) ({ top, rest } = buildOverall(rows, count || rows.length || 1));
  else {
    // Wins and Money tabs: top 20, then your own row at the bottom. A
    // plain player never appears in the top 20: their own row always
    // goes last. Trevor is always #1 here too: if his row is missing,
    // put him in at #1 from his fixed per-game wins (or his money, on
    // the Money tab) and push everyone else one rank down.
    // Then fill the top 20 with fake players under him, like the Overall board.
    if (!rows.some(r => r.role === 'owner')) {
      const ownerValue = state.lbKind === 'money' ? moneyOf(OWNER_STATS) : OWNER_STATS.gamesBase[state.lbKind].wins;
      rows = [{ uid: 'owner', name: 'Trevor', avatar: { ...DEFAULT_AVATAR }, role: 'owner', value: ownerValue, points: OWNER_POINTS_FALLBACK, level: OWNER_STATS.levelBase, money: moneyOf(OWNER_STATS), coins: coinsOf(OWNER_STATS), badges: BADGES.length }, ...rows];
      rows.sort(cmpBig);
    }
    // One account per name: dedupe so each name shows only once.
    rows = dedupeByName([...rows.filter(r => !String(r.uid).startsWith('fake-')), ...fakeRows(state.lbKind)]);
    const isOwnerViewer = state.user && state.profile?.role === 'owner';
    const pool = isOwnerViewer ? rows : rows.filter(r => r.uid !== state.user?.uid);
    pool.sort(cmpBig);
    pool.forEach((r, i) => { r.rank = i + 1; });
    top = pool.slice(0, 20);
    if (state.user && state.profile && !isOwnerViewer) {
      const mine = rows.find(r => r.uid === state.user.uid);
      const p = state.profile, wins = state.lbKind === 'money' ? moneyOf(p) : gameStats(p, state.lbKind).wins;
      rest = [mine || { uid: state.user.uid, name: p.name, avatar: p.avatar, role: p.role, value: wins, points: totalPoints(p), level: playerLevel(p).level, money: moneyOf(p), coins: coinsOf(p), badges: p.badges.length }];
      rest.forEach(r => { r.rank = pool.length + 1; });
    }
  }
  const unit = overall ? 'pts' : state.lbKind === 'money' ? '' : 'wins';
  // The big number on each row: money shows with a $ in front ($73.5Sp),
  // points show as "72.6Qa pts", wins as "16.9B wins".
  const fmtVal = r => state.lbKind === 'money' ? '$' + formatShort(r.value) : `${formatShort(r.value)} ${unit}`;
  const roleTag = r => r.role === 'owner' ? '<span class="role-tag owner">👑</span>' : '';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Every player on the board shows their dollars, points, coins and badges,
  // so nobody looks like they are missing any of them. Dollars show like the
  // hub ($10.00 when small, $73.5Sp when huge).
  const fmtDollars = m => { const v = BigInt(m ?? 0n); return v < 100000n ? '$' + formatBig(v) + '.00' : '$' + formatShort(v); };
  const rowStats = r => `${fmtDollars(r.money)} · 🪙 ${formatShort(r.coins ?? 0n)} · ⭐ ${formatShort(r.points ?? r.value ?? 0n)} pts · 🏅 ${(r.badges ?? 0)}/${BADGES.length}`;
  top.slice(0, 3).forEach((r, i) => {
    const d = document.createElement('div');
    d.className = `pod p${i + 1}`; d.style.animationDelay = (0.1 + (2 - i) * 0.12) + 's';
    d.innerHTML = `<canvas width="168" height="168"></canvas><div class="pod-name">${esc(r.name)} ${roleTag(r)}</div><div class="pod-val" title="${formatBig(r.value)}">${fmtVal(r)}</div><div class="pod-stats">${rowStats(r)}</div><div class="pod-block">${i + 1}</div>`;
    drawPortrait(d.querySelector('canvas'), r.avatar, { bg: false });
    pod.appendChild(d);
  });
  const addRow = (r, i) => {
    const li = document.createElement('li');
    const isMe = r.uid === state.user?.uid;
    li.className = 'lb-row' + (isMe ? ' me' : ''); li.style.animationDelay = Math.min(i, 15) * 0.03 + 's';
    const rank = formatBig(r.rank);
    li.innerHTML = `<span class="lb-rank${rank.length > 3 ? ' long' : ''}">${rank}</span><canvas width="88" height="88"></canvas>
      <span class="lb-main"><span class="lb-name">${esc(r.name)} ${roleTag(r)} ${!overall ? `<small>Lv ${formatShort(r.level ?? levelInfo(r.points).level)}</small>` : ''}${isMe ? '<span class="lb-you">YOU</span>' : ''}</span>
      <span class="lb-stats">${rowStats(r)}</span></span>
      <span class="lb-val" title="${formatBig(r.value)}">${fmtVal(r)}</span>`;
    drawPortrait(li.querySelector('canvas'), r.avatar);
    list.appendChild(li);
  };
  top.forEach(addRow);
  if (rest.length) {
    if (top.length) { const gap = document.createElement('li'); gap.className = 'lb-gap'; gap.textContent = '• • •'; list.appendChild(gap); }
    rest.forEach((r, i) => addRow(r, top.length + i));
  }
  if (!top.length) note.textContent = 'No rankings yet. Finish a match to get on the board!';
  else if (overall) note.textContent = `${WORLD_PLAYERS} players worldwide`;
  else if (backend.mode === 'demo') note.textContent = 'Demo mode shows only this device. Sign in online to compete with everyone.';
  else note.textContent = 'Top 20 players.';
}

function renderBadges() {
  const p = state.profile;
  const have = new Set(p.badges);
  $('#badge-summary').innerHTML = `<span class="big">${have.size} / ${BADGES.length}</span><div class="badge-progress"><div style="width:${(have.size / BADGES.length * 100).toFixed(1)}%"></div></div>`;
  const grid = $('#badge-grid'); grid.innerHTML = '';
  BADGES.forEach((b, i) => {
    const un = have.has(b.id);
    const prog = un ? null : badgeProgress(b.id, p);
    const d = document.createElement('div');
    d.className = 'badge-card ' + (un ? 'unlocked' : 'locked'); d.style.animationDelay = (i * 0.03) + 's';
    d.innerHTML = `${badgeSVG(b, un)}<div class="badge-name">${b.name}</div><div class="badge-desc">${b.desc}</div>
      ${prog !== null ? `<div class="badge-progress" style="margin-top:8px;height:6px"><div style="width:${(prog * 100).toFixed(0)}%"></div></div>` : ''}`;
    grid.appendChild(d);
  });
}

// ---------------- toasts ----------------
function badgeToast(b) {
  audio.play('badge');
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `${badgeSVG(b)}<div><b>Badge unlocked</b><span>${b.name}</span></div>`;
  $('#toasts').appendChild(t); setTimeout(() => t.remove(), 4200);
}
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast plain';
  t.innerHTML = `<div><span>${msg}</span></div>`;
  $('#toasts').appendChild(t); setTimeout(() => t.remove(), 4200);
}

// ---------------- settings ----------------
function syncVolumeInputs() {
  $$('.vol-music').forEach(i => i.value = Math.round(audio.vol.music * 100));
  $$('.vol-sfx').forEach(i => i.value = Math.round(audio.vol.sfx * 100));
}
$$('.vol-music').forEach(i => i.addEventListener('input', () => { audio.setVolume('music', i.value / 100); syncVolumeInputs(); }));
$$('.vol-sfx').forEach(i => { i.addEventListener('input', () => { audio.setVolume('sfx', i.value / 100); syncVolumeInputs(); }); i.addEventListener('change', () => audio.play('coin')); });
$('#btn-settings').addEventListener('click', () => {
  syncVolumeInputs();
  $('#settings-acct').textContent = backend.mode === 'demo' ? 'Demo mode: saved on this device only.' : `Signed in as ${state.user?.email || 'Google account'}`;
  // The owner never starts over: his numbers are the game's #1.
  $('#btn-start-over').classList.toggle('hidden', state.profile?.role === 'owner');
  disarmStartOver();
  $('#settings').classList.remove('hidden');
});
$('#btn-settings-close').addEventListener('click', () => { $('#settings').classList.add('hidden'); disarmStartOver(); });
$('#btn-edit-profile').addEventListener('click', () => { $('#settings').classList.add('hidden'); disarmStartOver(); openSetup(true); });
$('#profile-chip').addEventListener('click', () => openSetup(true));
$('#btn-signout').addEventListener('click', async () => { $('#settings').classList.add('hidden'); disarmStartOver(); try { sessionStorage.setItem('robloc_ask_name', '1'); } catch {} await backend.signOut(); });
// Start over: erase everything and begin again from zero. Two taps, so a
// stray tap cannot wipe a player. The owner never sees this button.
let startOverArmed = false;
function disarmStartOver() {
  startOverArmed = false;
  const b = $('#btn-start-over');
  if (!b) return;
  b.textContent = 'Start over';
  b.classList.remove('btn-danger');
  b.classList.add('btn-ghost');
}
$('#btn-start-over').addEventListener('click', async () => {
  if (!state.profile || state.profile.role === 'owner') return;
  const b = $('#btn-start-over');
  if (!startOverArmed) {
    startOverArmed = true;
    b.textContent = 'Tap again to erase everything';
    b.classList.remove('btn-ghost');
    b.classList.add('btn-danger');
    return;
  }
  disarmStartOver();
  b.disabled = true;
  try {
    state.profile = await backend.resetProfile();
    $('#settings').classList.add('hidden');
    enterHub();
    toast('Starting from zero!');
  } catch (e) {
    console.error(e);
    toast('Could not start over: ' + (e.code || e.message));
  } finally { b.disabled = false; }
});

// ---------------- game host ----------------
// Trevor (2026-12-09): "it'll be harder and harder" — when a game
// continues round after round, each round is one difficulty tier harder
// than the last (Easy → Mid → Hard → Expert → Impossible), capped at
// Impossible. A game with a fixed difficulty (Nightmare is always
// Impossible) stays where it is.
const DIFF_ORDER = ['boost', 'rookie', 'pro', 'legend', 'tough'];
function nextHarderDiff(difficulty, fixedDifficulty) {
  if (fixedDifficulty) return difficulty;
  const i = DIFF_ORDER.indexOf(difficulty);
  if (i < 0) return difficulty;
  return DIFF_ORDER[Math.min(DIFF_ORDER.length - 1, i + 1)];
}
const host = {
  game: null, inst: null, raf: 0, paused: false, ended: false, options: {},
  canvas: $('#game-canvas'), view: { W: 1280, H: 720, ox: 0, oy: 0, scale: 1 },

  resize() {
    const cw = innerWidth, ch = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
    const scale = Math.min(cw / 1280, ch / 720);
    const W = Math.min(cw / scale, 1280 * 1.45), H = Math.min(ch / scale, 720 * 1.45);
    this.view = { W, H, ox: (W - 1280) / 2, oy: (H - 720) / 2, scale };
    this.canvas.style.width = (W * scale) + 'px'; this.canvas.style.height = (H * scale) + 'px';
    this.canvas.width = Math.round(W * scale * dpr); this.canvas.height = Math.round(H * scale * dpr);
    this.pxScale = scale * dpr;
  },

  open(game) {
    this.game = game;
    $('#game-layer').classList.remove('hidden');
    $('#pregame').classList.remove('hidden');
    $('#pause-menu').classList.add('hidden'); $('#results').classList.add('hidden');
    $('#touch-controls').classList.remove('on');
    this.resize();
    this.startIdle();
  },
  startIdle() {
    // Draws the game's attract scene behind the pre-game menu.
    cancelAnimationFrame(this.raf);
    const ctx = this.canvas.getContext('2d'), t0 = performance.now();
    const loop = now => {
      ctx.setTransform(this.pxScale, 0, 0, this.pxScale, 0, 0);
      ctx.translate(this.view.ox, this.view.oy);
      this.game.drawThumb(ctx, 1280, 720, Math.max(0, now - t0) / 1000, this.view);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  },
  start(options) {
    this.options = options;
    this.overtime = 0;
    $('#pregame').classList.add('hidden'); $('#results').classList.add('hidden'); $('#pause-menu').classList.add('hidden');
    $('#game-layer').classList.add('playing');
    $('#touch-controls').classList.toggle('on', input.touchMode);
    input.enabled = true; input.reset(); input.setTapMode(false); input.setLabels(this.game.labels.a, this.game.labels.b);
    this.fx = new FX();
    this.paused = false; this.ended = false;
    // Win rates (Trevor, 2026-12-07): the chance of getting the easy game
    // (boost) on the difficulty you picked. Trevor: Easy 90, Mid 80,
    // Hard 75, Expert 65, Impossible 60. Everyone else: Easy 45, Mid 35,
    // Hard 25, Expert 10, Impossible 5. If you don't get the easy game,
    // Trevor plays the difficulty he picked; everyone else gets the hard
    // game (tough). The numbers are never shown in the game.
    const isOwner = isOwnerName(state.profile?.name);
    const diffKey = options.difficulty || 'rookie';
    const winChance = isOwner
      ? (OWNER_WIN_CHANCE[diffKey] ?? 80)
      : (OTHER_WIN_CHANCE[diffKey] ?? 25);
    const boost = Math.random() * 100 < winChance;
    const tough = !boost && !isOwner;
    const shop = {
      profile: () => state.profile,
      buy: async (item, cents, tax = 0) => {
        const res = await backend.purchase(item.id, cents, state.profile, tax);
        state.profile = normalizeProfile(res.profile);
        return res;
      },
      bossTotal: () => backend.bossTotal(),
      // Superpowers: buy one with dollars AND coins in the mall search, hold it for the next match.
      buyPower: async power => {
        const res = await backend.spendPower(power);
        state.profile = normalizeProfile(res.profile);
        setPowerHeld(power.id);
        return res;
      },
      powerHeld: () => getPowerHeld(),
    };
    // Test hook: records the win-rate flags for the game that just started,
    // so a test can count how often Trevor gets the easy game and how
    // often everyone else gets the hard game.
    if (typeof window !== 'undefined') window.__lastGame = { game: this.game.id, boost, tough };
    this.inst = this.game.create({ input, audio, fx: this.fx, options: { ...options, boost, tough }, profile: state.profile, shop, end: r => this.finish(r), toast });
    audio.music(this.game.music);
    cancelAnimationFrame(this.raf);
    this.last = performance.now();
    const ctx = this.canvas.getContext('2d');
    const loop = now => {
      const dt = Math.min(1 / 30, (now - this.last) / 1000); this.last = now;
      if (input.pausePressed && !this.ended) this.paused ? this.resume() : this.pause();
      if (!this.paused) {
        input.update(dt);
        this.inst.update(dt);
        this.fx.update(dt);
      }
      input.endFrame();
      ctx.setTransform(this.pxScale, 0, 0, this.pxScale, 0, 0);
      ctx.translate(this.view.ox + this.fx.sx, this.view.oy + this.fx.sy);
      this.inst.draw(ctx, this.view);
      this.fx.drawFlash(ctx, this.view.W, this.view.H);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  },
  pause() {
    if (!this.inst || this.ended) return;
    this.paused = true; input.reset(); syncVolumeInputs();
    $('#pause-menu').classList.remove('hidden'); audio.setCrowd(0.1);
  },
  resume() { this.paused = false; $('#pause-menu').classList.add('hidden'); input.reset(); },
  close() {
    cancelAnimationFrame(this.raf); this.inst = null; input.enabled = false; input.setTapMode(false); audio.setCrowd(0);
    $('#game-layer').classList.add('hidden'); $('#game-layer').classList.remove('playing');
    enterHub();
  },
  async finish(result) {
    // Trevor (2026-12-07): the game never ends until someone loses.
    // A draw is not an ending — play another round until someone wins
    // and someone loses. The superpower is not spent on a draw; it
    // carries into the next round and is only spent when the match
    // finally ends with a win or a loss.
    // Trevor (2026-12-09): "When I say game continues till someone wins
    // it'll be harder and harder" — each round after a win or a draw is
    // HARDER than the last, never easier. The difficulty steps up one
    // tier per round (Easy → Mid → Hard → Expert → Impossible), capped
    // at Impossible. A game with a fixed difficulty (Nightmare) stays
    // where it is.
    if (result.outcome === 'draw') {
      this.overtime = (this.overtime || 0) + 1;
      const round = this.overtime;
      toast(`It's a draw! Round ${round + 1} — play until someone wins!`);
      this.options = { ...this.options, difficulty: nextHarderDiff(this.options.difficulty, this.game.fixedDifficulty) };
      this.start(this.options);
      this.overtime = round;
      return;
    }
    // Trevor (2026-12-07): "when I'm playing the game stops and says
    // victory" — a WIN does not end the game either. Only a LOSS ends
    // it. When you win a round, you keep the reward for that round and
    // play another round, until you lose. The superpower is NOT spent
    // on a won round — it carries into the next round, like on a draw,
    // and is only spent when the match finally ends.
    // Trevor (2026-12-09): harder and harder — a won round also steps
    // the difficulty up one tier for the next round (see the draw branch).
    if (result.outcome === 'win') {
      this.overtime = (this.overtime || 0) + 1;
      const round = this.overtime;
      try {
        if (this.options.power === 'double') result.match.doublePoints = true;
        if (this.options.power === 'lucky') result.match.doubleCoins = true;
        if (this.options.power === 'shield') result.match.shield = true;
        const res = await backend.recordMatch(result.match, state.profile);
        state.profile = normalizeProfile(res.profile);
        toast(`You won Round ${round + 1}! +${res.reward.points} pts — keep going until someone loses!`);
      } catch (e) {
        console.warn('Could not save the round reward', e);
        toast(`You won Round ${round + 1}! Keep going until someone loses!`);
      }
      this.options = { ...this.options, difficulty: nextHarderDiff(this.options.difficulty, this.game.fixedDifficulty) };
      this.start(this.options);
      this.overtime = round;
      return;
    }
    // A game must never finish twice: a second finish would save the
    // match a second time and pay the reward twice.
    if (this.ended) return;
    this.ended = true; input.enabled = false; input.reset();
    $('#touch-controls').classList.remove('on'); $('#game-layer').classList.remove('playing');
    const banner = $('#results-banner');
    banner.textContent = result.outcome === 'win' ? 'VICTORY!' : result.outcome === 'draw' ? 'DRAW' : 'GOOD GAME';
    banner.className = 'results-banner' + (result.outcome === 'win' ? '' : ' lose');
    $('#results-score').textContent = result.scoreline;
    $('#results-stats').innerHTML = result.stats.join(' · ');
    $('#rw-points').textContent = '+0'; $('#rw-coins').textContent = '+0'; $('#rw-money').textContent = '+$0.00';
    $('#results-badges').innerHTML = '';
    $('#results-save').textContent = 'Saving your rewards…';
    setTimeout(() => $('#results').classList.remove('hidden'), 900);
    audio.play(result.outcome === 'win' ? 'win' : result.outcome === 'draw' ? 'draw' : 'lose');
    try {
      // Superpowers: Double Points doubles the points, Double Coins doubles
      // the coins, Shield pays the draw reward even when you lose.
      if (this.options.power === 'double') result.match.doublePoints = true;
      if (this.options.power === 'lucky') result.match.doubleCoins = true;
      if (this.options.power === 'shield') result.match.shield = true;
      // The power is only spent now that the match is done. A held power
      // (bought in the mall) is used up; a new power is charged now. If
      // the match was cancelled instead, this never runs, so the power
      // stays — cancelling or restarting a match never loses a superpower.
      if (this.options.power && this.options.power !== 'none') {
        const sp = SUPERPOWERS.find(p => p.id === this.options.power);
        if (sp && sp.cost > 0) {
          if (this.options.powerHeld) {
            clearPowerHeld();
          } else if (this.options.powerUnpaid) {
            try {
              const res = await backend.spendPower(sp);
              state.profile = normalizeProfile(res.profile);
            } catch (e) {
              console.warn('Could not charge for the superpower', e);
            }
          }
        }
        // The power was spent on this match only — the next match starts
        // without one, so "Play again" does not get it for free.
        delete this.options.power;
        delete this.options.powerHeld;
        delete this.options.powerUnpaid;
      }
      const res = await backend.recordMatch(result.match, state.profile);
      state.profile = normalizeProfile(res.profile);
      setTimeout(() => {
        countUp('#rw-points', res.reward.points); countUp('#rw-coins', res.reward.coins, true);
        countUp('#rw-money', res.reward.cents || 0, false, c => (c < 0 ? '-$' : '+$') + (Math.abs(c) / 100).toFixed(2));
        res.newBadges.forEach((id, i) => {
          const b = BADGE_MAP[id]; if (!b) return;
          const d = document.createElement('div'); d.className = 'mini-badge'; d.style.animationDelay = (0.8 + i * 0.25) + 's';
          d.innerHTML = badgeSVG(b) + b.name; $('#results-badges').appendChild(d);
          setTimeout(() => badgeToast(b), 1400 + i * 700);
        });
        // The rewards are saved — to the account when Firebase accepts
        // them, otherwise on this device (the cloud sync runs in the
        // background), so the player always keeps what they earned.
        $('#results-save').textContent = backend.mode === 'demo' ? 'Saved on this device.' : 'Saved ✓';
      }, 1200);
    } catch (e) {
      console.error(e);
      $('#results-save').textContent = e.code === 'permission-denied'
        ? 'Rewards not saved: the Firebase rules need to be published again (see README).'
        : 'Could not save rewards: ' + (e.code || e.message);
    }
  },
};
function countUp(sel, to, coin, fmt = v => (v < 0 ? '' : '+') + v) {
  const el = $(sel), t0 = performance.now(), dur = 1100;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur);
    el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - k, 3))));
    if (k < 1) { if (Math.random() < 0.4) audio.play('tick'); requestAnimationFrame(step); } else if (coin) audio.play('coin');
  };
  requestAnimationFrame(step);
}
addEventListener('resize', () => { if (!$('#game-layer').classList.contains('hidden')) host.resize(); });
// Taps and clicks on the game canvas go to the game in its 1280×720 coordinates.
host.canvas.addEventListener('pointerdown', e => {
  if (!host.inst || host.paused || host.ended) return;
  const r = host.canvas.getBoundingClientRect(), v = host.view;
  input.taps.push({ x: (e.clientX - r.left) / v.scale - v.ox, y: (e.clientY - r.top) / v.scale - v.oy });
});
document.addEventListener('visibilitychange', () => { if (document.hidden && host.inst && !host.ended) host.pause(); });

function openPregame(g) {
  // In Christmas mode there is no hub to go back to — hide the back button.
  $('#btn-pregame-back').classList.toggle('hidden', CHRISTMAS_MODE && g.id === 'christmastree');
  $('#pregame-title').textContent = g.title;
  $('#pregame-desc').textContent = g.desc;
  $('#pregame-howto').innerHTML = g.howto;
  $('#diff-seg').parentElement.classList.toggle('hidden', !!g.noDifficulty);
  $('#btn-play').textContent = g.playLabel || 'PLAY';
  // A game with a fixed difficulty (Nightmare is always Impossible)
  // locks the picker to it — the other buttons can't be picked.
  const fixedDiff = g.fixedDifficulty || null;
  $$('#diff-seg button').forEach(b => {
    b.classList.toggle('active', b.dataset.v === (fixedDiff || host.lastDiff || 'rookie'));
    b.disabled = !!fixedDiff && b.dataset.v !== fixedDiff;
  });
  // Superpowers: dollars AND coins buy a power for this match, like a real game. Hidden for the mall.
  const powerBlock = $('#power-block'), powerSeg = $('#power-seg');
  powerBlock.classList.toggle('hidden', !!g.noDifficulty);
  if (!g.noDifficulty) {
    const coins = Number(coinsOf(state.profile || {}));
    const dollars = Number(moneyOf(state.profile || {}));
    const held = getPowerHeld();
    $('#power-coins').textContent = `· you have $${formatShort(dollars)} · ${formatShort(coins)} 🪙`;
    powerSeg.innerHTML = SUPERPOWERS.map(p =>
      `<button data-v="${p.id}" class="${p.id === (held || 'none') ? 'active' : ''}" ${(p.cost > coins || p.dollars > dollars) && p.id !== held ? 'disabled' : ''}>${p.icon} ${p.name}<small>${p.id === held ? 'ready!' : p.cost === 0 ? 'free' : '$' + p.dollars + ' + ' + p.cost + ' coins'}</small></button>`).join('');
    const showDesc = id => { const p = SUPERPOWERS.find(x => x.id === id); $('#power-desc').textContent = (p?.desc || '') + (id === held && held ? ' Ready — already paid!' : ''); };
    showDesc(held || 'none');
    powerSeg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      if (b.disabled) return;
      powerSeg.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
      showDesc(b.dataset.v);
    }));
  }
  const extra = $('#extra-opt'); extra.innerHTML = '';
  (g.options || []).forEach(opt => {
    extra.innerHTML += `<span class="field-label">${opt.label}</span><div class="seg" data-opt="${opt.key}">${opt.choices.map((c, i) => `<button data-v="${c.v}" class="${i === (opt.default || 0) ? 'active' : ''}">${c.label}<small>${c.sub || ''}</small></button>`).join('')}</div>`;
  });
  extra.querySelectorAll('.seg').forEach(seg => seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => seg.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b)))));
  stopThumbs();
  host.open(g);
}
$$('#diff-seg button').forEach(b => b.addEventListener('click', () => $$('#diff-seg button').forEach(x => x.classList.toggle('active', x === b))));
$('#btn-pregame-back').addEventListener('click', () => host.close());
$('#btn-play').addEventListener('click', async () => {
  const opts = { difficulty: $('#diff-seg .active').dataset.v };
  host.lastDiff = opts.difficulty;
  $$('#extra-opt .seg').forEach(seg => opts[seg.dataset.opt] = seg.querySelector('.active').dataset.v);
  // Superpower: the power is only spent when the match actually ends.
  // If the player cancels or restarts the match, the power is NOT lost —
  // a held power stays held, and a new power is only charged at the end.
  const powerBtn = $('#power-seg .active');
  const power = powerBtn ? powerBtn.dataset.v : 'none';
  if (power && power !== 'none') {
    const sp = SUPERPOWERS.find(p => p.id === power);
    if (sp && sp.cost > 0) {
      if (power === getPowerHeld()) {
        opts.power = power;
        opts.powerHeld = true;
      } else {
        // New power: check the player can afford it now, but only charge
        // when the match ends (so cancelling costs nothing).
        const coins = Number(coinsOf(state.profile || {}));
        const dollars = Number(moneyOf(state.profile || {}));
        if (sp.cost > coins || sp.dollars > dollars) {
          toast('Not enough money or coins for that superpower!');
          return;
        }
        opts.power = power;
        opts.powerUnpaid = true;
      }
    }
  }
  audio.play('whoosh');
  host.start(opts);
});
$('#btn-pause').addEventListener('click', () => host.paused ? host.resume() : host.pause());
$('#btn-resume').addEventListener('click', () => host.resume());
$('#btn-restart').addEventListener('click', () => host.start(host.options));
$('#btn-quit').addEventListener('click', () => host.close());
$('#btn-results-hub').addEventListener('click', () => host.close());
$('#btn-results-again').addEventListener('click', () => host.start(host.options));

// ---------------- animated background ----------------
(function bg() {
  const cv = $('#bg-canvas'), ctx = cv.getContext('2d');
  let w, h, dots = [], orbs = [];
  const resize = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    w = cv.width = innerWidth * dpr; h = cv.height = innerHeight * dpr;
    dots = Array.from({ length: 70 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.6 + 0.4) * dpr, p: Math.random() * 6 }));
    orbs = [['#22d3ee', 0.2], ['#f472b6', 0.15], ['#818cf8', 0.18]].map(([c, a], i) => ({ c, a, x: w * (0.2 + i * 0.3), y: h * (0.3 + (i % 2) * 0.4), r: Math.max(w, h) * 0.28, s: 0.1 + i * 0.05 }));
  };
  resize(); addEventListener('resize', resize);
  const loop = now => {
    const t = now / 1000;
    if ($('#game-layer').classList.contains('hidden')) {
      ctx.clearRect(0, 0, w, h);
      orbs.forEach((o, i) => {
        const x = o.x + Math.sin(t * o.s + i) * w * 0.1, y = o.y + Math.cos(t * o.s * 1.3 + i) * h * 0.08;
        const g = ctx.createRadialGradient(x, y, 0, x, y, o.r);
        g.addColorStop(0, o.c + '33'); g.addColorStop(1, o.c + '00');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      });
      dots.forEach(d => { ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * 0.8 + d.p)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill(); });
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();

buildSwatches();
syncVolumeInputs();
boot();
