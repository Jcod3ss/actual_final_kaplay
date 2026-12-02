//Created by Jason C, Joseph V, Marcos M, Zach R

nn.on("load", () => {
      kaplay({
        // Keyboard button setup
        buttons: {
          moveUp: {
            keyboard: ["up", "w"],
            gamepad: "dpad-up",
          },
          moveDown: {
            keyboard: ["down", "s"],
            gamepad: "dpad-down",
          },
          moveLeft: {
            keyboard: ["left", "a"],
            gamepad: "dpad-left",
          },
          moveRight: {
            keyboard: ["right", "d"],
            gamepad: "dpad-right",
          },
        },
      });

      //Global Variables
      const SPEED = 235;
      const BOOST_SPEED = 370;
      const JUMP_FORCE = 500;
      let playerSpeed = SPEED;
      let boostActive = false;
      let soundEffect, bgm;
      let isPlaying = false;
      let timeLeft = 180;
      let healthText = 0;
      let energyText = 0;
      let hth = 0;
      let ene = 0;
      let spawnSide = "left";
      let hPoint;
      let player;
      let tDamage = true;
      let cLevel = "level1";

      //Loading Sprites
      //Player
      loadSprite("wizard", "assets/wizardsprite.png", {
        sliceX: 2,
        sliceY: 2,
        anims: {
          run: {
            from: 0,
            to: 3,
            loop: true,
          }
        }
      });
      //Enemy
      loadSprite("enemy", "assets/monsterspritesheet.png", {
        sliceX: 2,
        sliceY: 2,
        anims: {
          idle: {
            from: 0,
            to: 2,
            loop: true,
          }
        }
      });
      //Collectible Pots
      loadSprite("pot", "assets/Potion.png", {
        sliceX: 2,
        sliceY: 3,
        anims: {
          idle: {
            from: 0,
            to: 4,
            loop: true,
          }
        }
      });
      loadSprite("Bpot", "assets/B_Potion.png", {
        sliceX: 2,
        sliceY: 3,
        anims: {
          idle: {
            from: 0,
            to: 4,
            loop: true,
          }
        }
      });
      //Platform
      loadSprite("ground", "assets/platform.png");
      //Backgrounds
      loadSprite("bg", "assets/game_bg.png");
      loadSprite("bg2", "assets/cave_bg.png");
      loadSprite("bg3", "assets/forest.png");
      loadSprite("death", "assets/ls.gif");
      //Projectile
      loadSprite("knife", "assets/spell.png");
      //portal
      loadSprite("portal", "assets/portal.png");
      //spawn
      loadSprite("eSpawn", "assets/monstercannon.png");
      //cannon
      loadSprite("cannon", "assets/cannon.png");
      //projectile
      loadSprite("star", "assets/starprojectile.png", {
        sliceX: 2,
        sliceY: 3,
        anims: {
          idle: {
            from: 0,
            to: 4,
            loop: true,
            speed: 10,
          }
        }
      });

      //Audio
      loadSound(
        "dead", "assets/dead.mp3"
      );
      loadSound(
        "step", "assets/step.mp3"
      );
      loadSound(
        "drink", "assets/drink.mp3"
      );
      loadMusic(
        "bgm", "assets/bgmusic.mp3"
      );

      //Sound effect logic
      function playSoundEffect () {
        // sound logic
        if (!isPlaying) {
          isPlaying = true;
          soundEffect = play("step", {
            volume: 0.5,
          });
          soundEffect.onEnd(() => {
            isPlaying = false;
          })
        }
      }

      //Making Platforms with the sprite
      function makePlatform (x, y, w = 200) {
        add([
          sprite("ground"),
          //rect(w, 40),
          outline(6),
          scale(2),
          area(),
          pos(x, y),
          body({
            isStatic: true
          }),
          "platform"
        ]);
      }

      //Makes a moving platform horizontally
      function MovingP (x, y, lLim, rLim) {
        const platform = add([
          sprite("ground"),
          outline(6),
          scale(2),
          area(),
          pos(x, y),
          body({
            isStatic: true
          }),
          "platform"
        ]);
        let dir = 1;
        platform.onUpdate(() => {
          platform.pos.x += 100 * dir * dt();
          if (platform.pos.x >= rLim) {
            dir = -1;
          }
          if (platform.pos.x <= lLim) {
            dir = 1;
          }
        });
        
      }
        //same code above but it just moves vertically by changing the y value
        function MovingPVert (x, y, lLim, rLim) {
          const platform = add([
            sprite("ground"),
            outline(6),
            scale(2),
            area(),
            pos(x, y),
            body({
              isStatic: true
            }),
            "platform"
          ]);
          let dir = 1;
          platform.onUpdate(() => {
            platform.pos.y += 100 * dir * dt();
            if (platform.pos.y >= rLim) {
              dir = -1;
            }
            if (platform.pos.y <= lLim) {
              dir = 1;
            }
          });

        }

        //Spawns the red pot
        function spawnPot (x, y) {
          const pot = add([
            sprite("pot"),
            pos(x, y),
            scale(2),
            area(),
            //body(), this is what caused the pot to fall
            anchor("center"),
            "pot"
          ]);
          pot.play("idle");
        }


        //Spawns the blue pot
        function spawnBPot (x, y) {
          const Bpot = add([
            sprite("Bpot"),
            pos(x, y),
            scale(2),
            area(),
            //body(), this is what caused the pot to fall
            anchor("center"),
            "Bpot"
          ]);
          Bpot.play("idle");
        }


        //Spawns the enemy
        function spawnEnemy (maxX = 4300) {
          const spawnX = rand(100, maxX);
          const spawnY = rand(height() - 500, height() - 160);
          const enemy = add([ //Later change this to where the platforms are actually placed
            sprite("enemy"),
            scale(2),
            pos(spawnX, spawnY),
            area(),
            anchor("center"),
            "enemy"
          ]);
          enemy.play("idle");

          //updates the enemy to go for the player. If the player passes wave 1, the code checks if there are two players and moves to the one where the player actually exists
          enemy.onUpdate(() => {
            if (player && player.exists()) {
              enemy.moveTo(player.pos, 170);
            }
          });

        }

        //Spawns in the enemies in a set wave; will later get rid of
        //Spawns in the enemies in a set wave; will later get rid of
        function spawnEnemyWave (maxX = 4300) {
          function spawnChunk () {
            const amount = rand(4, 6);
            for (let i = 0; i < amount; i++) {
              spawnEnemy(maxX);
            }
            wait(rand(3, 4), spawnChunk);
          }
          wait(rand(3, 4), spawnChunk);
        }

        //Shoots a star from the cannon
        function shootStar (x, y) {
          const star = add([
            sprite("star"),
            pos(x, y),
            scale(1.5),
            anchor("center"),
            area(),
            move(DOWN, 300),
            offscreen({
              destroy: true
            }),
            "star"
          ]);

          star.play("idle");
        }

        //Creates a cannon and makes it shoot stars
        function spawnCannon (x, y) {
          add([
            sprite("cannon"),
            pos(x, y),
            scale(5),
            anchor("center"),
          ]);

          loop(2, () => {
            shootStar(x, y + 100);
          });
        }

        //instructions scene
        scene("instructions", () => {
          //background
          add([
            rect(width(), height()),
            pos(0, 0),
            color(25, 25, 55),
            fixed(),
          ]);
          //title
          add([
            text("night of the mage", {
              size: 42
            }),
            pos(center().x, 55),
            anchor("center"),
            color(YELLOW),
            fixed(),
          ]);
          add([
            text("how to play", {
              size: 28
            }),
            pos(center().x, 110),
            anchor("center"),
            color(WHITE),
            fixed(),
          ]);

          //instructions
          const instructions = [
            "use wasd keys to move",
            "Press F to shoot spell",
            "Press R after collecting 3 blue potions for bigger spell",
            "collect blue poitions to increase speed",
            "collect red potions to increase health",
            "reach the portal to advance to next level",
            "watch timer or you will LOSE!",
          ];
          instructions.forEach((line, i) => {
            add([
              text(line, {
                size: 18
              }),
              pos(center().x, 165 + i * 38),
              anchor("center"),
              color(WHITE),
              fixed(),
            ]);
          });
          //start
          add([
            text("Press enter to start", {
              size: 24
            }),
            pos(center().x, height() - 40),
            anchor("center"),
            color(YELLOW),
            fixed(),
          ]);
          onKeyPress("enter", () => {
            go("level1");
          });
        });
        //1st level
        scene("level1", () => {
          cLevel = "level1";
          setGravity(640);
          tDamage = true;
          let facing = RIGHT;

          //adds background
          add([
            sprite("bg"),
            pos(0, 0),
            scale(20),
            fixed(),
          ]);

          //Adds player sprite to the game
          player = add([
            sprite("wizard"),
            pos(100, height() - 160),
            anchor("center"),
            area(),
            scale(2),
            body({
              jumpForce: JUMP_FORCE,
            }),
            doubleJump(),
            health(3)
          ]);
          //shows how much health you have
          /** const heatlhText = add([
            text(hth.toString(), {
              size: 24,
            }),
            pos(24, 24),
            color(RED),
            fixed(),
            z(100),//makes it so things dont overlap eachother
          ]); **/

          //Shows how much energy you have
          const energyText = add([
            text("Energy: " + ene.toString(), {
              size: 24,
            }),
            pos(24, 55),
            color(BLUE),
            fixed(),
            z(100),
          ]);

          const timer = add([
            text(timeLeft.toFixed(0)),
            pos(width() - 24, 24),
            anchor("topright"),
            color(GREEN),
            fixed(),
            z(100),
          ]);



          //added this over here instead of the health section because this is where player is actually defined
          const hPoint = add([
            text("Health: " + player.hp(), {
              size: 24,
            }),
            pos(24, 25),
            color(RED),
            fixed(),
            z(10)
          ]);


          //Lvl Exit
          const levelExit = add([
            sprite("portal"),
            // rect(30, 140),
            pos(3970, height() - 500),
            area(),
            scale(10),
            //color(GREEN),
            "levelExit"
          ]);

          //Platform Setting
          makePlatform(0, height() - 80, 350);
          makePlatform(420, height() - 170, 180);
          makePlatform(880, height() - 260, 160);
          makePlatform(1220, height() - 170, 180);
          makePlatform(1470, height() - 280, 180);
          makePlatform(1930, height() - 190, 180);
          makePlatform(2390, height() - 300, 180);
          makePlatform(2850, height() - 200, 180);
          makePlatform(3300, height() - 290, 200);
          makePlatform(3770, height() - 200, 250);


          //Collectibles
          //Health pots
          spawnPot(1360, height() - 180);
          spawnPot(1550, height() - 330);

          //Energy pots
          spawnBPot(600, height() - 220);
          spawnBPot(1300, height() - 220);
          spawnBPot(2000, height() - 240);
          spawnBPot(2900, height() - 250);

          // ENEMIES get rid of later
          spawnEnemyWave(4500);

          //Player Controls
          onButtonDown("moveRight", () => {
            // move right
            player.move(playerSpeed, 0);
            facing = RIGHT;
            player.flipX = true;
            playSoundEffect();
            player.play("run");
          });

          onButtonDown("moveLeft", () => {
            // move left
            player.move(-playerSpeed, 0);
            facing = LEFT;
            player.flipX = false;
            playSoundEffect();
            player.play("run");
          });

          onButtonDown("moveUp", () => {
            // jump logic
            player.doubleJump();
          });

          //Projectile
          function shoot () {
            add([
              sprite("knife"),
              pos(player.pos),
              anchor("center"),
              area(),
              move(facing, 500),
              offscreen({
                destroy: true
              }),
              "bullet",
            ]);
          }
          onKeyPress("f", shoot);
          onGamepadButtonPress("B", shoot);

          function exAtk () {
            if (ene >= 3) {
              ene -= 3;
              energyText.text = "Energy: " + ene.toString();

              add([
                sprite("knife"),
                pos(player.pos),
                anchor("center"),
                area(),
                move(facing, 500),
                scale(5),
                offscreen({
                  destroy: true
                }),
                "exbullet",
              ]);
            }
          }
          onKeyPress("r", exAtk);


          // CAMERA
          setCamScale(1);
          // camera follow
          player.onUpdate(() => {
            setCamPos(player.pos);
          })

          //Updates the timer and if the player doesn't get to the end at a certain time, they lose
          onUpdate(() => {
            // timer logic
            timeLeft -= dt();
            timer.text = timeLeft.toFixed(1);
            // lose check
            if (timeLeft <= 0) {
              go("lose");
            }

            //if player falls beyond this limit, the game will go to lose
            if (player.pos.y > height() + 250) {
              go("lose");
            }
          });


          //Collectables
          player.onCollide("pot", (item) => {
            // collect logic
            destroy(item);
            play("drink");
            //Allows the player to heal until they reach 3 health
            if (player.hp() < 3) {
              player.heal(1);
            }
            hPoint.text = "Health: " + player.hp();
          });

          player.onCollide("Bpot", (item) => {
            // collect logic
            destroy(item);
            play("drink");
            ene++;
            energyText.text = "Energy: " + ene.toString();

            //speed boost
            playerSpeed = BOOST_SPEED;
            boostActive = true;
            //boost timer
            wait(6, () => {
              playerSpeed = SPEED;
              boostActive = false;
            });
          });


          //Added a collision to the enemy sprite where if the player touches it, it gets hurt and loses 1 health. 
          player.onCollide("enemy", () => {
            if (tDamage) {
              tDamage = false;
              player.hurt(1);
              hPoint.text = "Health: " + player.hp();
              if (player.hp() <= 0) {
                go("lose");
              }
              wait(1, () => {
                tDamage = true;
              })
            }
          });

          //Bullet and enemy collision
          onCollide("bullet", "enemy", (bullet, enemy) => {
            // projectile collision
            destroy(bullet);
            destroy(enemy);
          });
          onCollide("exbullet", "enemy", (bullet, enemy) => {
            destroy(enemy);
          });

          //Transition
          const fade = add([
            rect(width(), height()),
            pos(0, 0),
            color(BLACK),
            opacity(0),
            fixed(),
          ]);

          //Lvl Exit; change later
          player.onCollide("levelExit", () => {
            // level transition
            tween(
              0,
              1,
              0.5,
              (value) => {
                fade.opacity = value;
              },
              easings.linear);
            wait(0.5, () => {
              spawnSide = "left";
              go("level2")
            });
          });
        });

        //Start of Scene 2
        scene("level2", () => {
          cLevel = "level2";
          setGravity(640);
          tDamage = true;
          let facing = RIGHT;

          //adds background
          add([
            sprite("bg2"),
            pos(0, 0),
            scale(15),
            fixed(),
          ]);

          //shows how much health you have
          /**
          const heatlhText = add([
            text(hth.toString(), {
              size: 24,
            }),
            pos(24, 24),
            color(RED),
            fixed(),
            z(100),
          ]); **/

          //Shows how much energy you have
          const energyText = add([
            text("Energy: " + ene.toString(), {
              size: 24,
            }),
            pos(24, 55),
            color(BLUE),
            fixed(),
            z(100, )
          ]);

          const timer = add([
            text(timeLeft.toFixed(0)),
            pos(width() - 24, 24),
            anchor("topright"),
            color(GREEN),
            fixed(),
            z(100),
          ]);

          //Adds player sprite to the game
          player = add([
            sprite("wizard"),
            pos(100, height() - 160),
            anchor("center"),
            area(),
            scale(2),
            body({
              jumpForce: JUMP_FORCE,
            }),
            doubleJump(),
            health(3),
          ]);
          const hPoint = add([
            text("Health: " + player.hp(), {
              size: 24,
            }),
            pos(24, 25),
            color(RED),
            fixed(),
            z(10)
          ]);

          //Lvl Exit
          const levelExit = add([
            sprite("portal"),
            // rect(30, 140),
            pos(4500, height() - 500),
            area(),
            scale(10),
            //color(GREEN),
            "levelExit"
          ]);

          //Platform Setting
          makePlatform(0, height() - 80, 220);
          makePlatform(450, height() - 220, 140);
          makePlatform(900, height() - 340, 110);
          MovingPVert(1300, height() - 280, 150);
          makePlatform(1750, height() - 430, 110);
          makePlatform(2150, height() - 500, 160);
          makePlatform(2600, height() - 430, 120);
          makePlatform(3050, height() - 330, 140);
          MovingPVert(3500, height() - 400, 110);
          makePlatform(3900, height() - 260, 150);
          makePlatform(4350, height() - 150, 250);


          //Collectibles
          //Health pots
          spawnPot(200, height() - 140);
          spawnPot(950, height() - 400);
          spawnPot(1800, height() - 490);
          spawnPot(2650, height() - 420);
          spawnPot(3950, height() - 240);

          //Energy pots
          spawnBPot(500, height() - 280);
          spawnBPot(1350, height() - 340);
          spawnBPot(2200, height() - 540);
          spawnBPot(3100, height() - 370);
          spawnBPot(4400, height() - 210);

          //ENEMIES get rid of later
          spawnEnemyWave(4500);

          //Player Controls
          onButtonDown("moveRight", () => {
            // move right
            player.move(playerSpeed, 0);
            facing = RIGHT;
            player.flipX = true;
            playSoundEffect();
            player.play("run");
          });

          onButtonDown("moveLeft", () => {
            // move left
            player.move(-playerSpeed, 0);
            facing = LEFT;
            player.flipX = false;
            playSoundEffect();
            player.play("run");
          });

          onButtonDown("moveUp", () => {
            // jump logic
            player.doubleJump();
          });

          //Projectile
          function shoot () {
            add([
              sprite("knife"),
              pos(player.pos),
              anchor("center"),
              area(),
              move(facing, 500),
              offscreen({
                destroy: true
              }),
              "bullet",
            ]);
          }
          onKeyPress("f", shoot);

          function exAtk () {
            if (ene >= 3) {
              ene -= 3;
              energyText.text = "Energy: " + ene.toString();

              add([
                sprite("knife"),
                pos(player.pos),
                anchor("center"),
                area(),
                move(facing, 500),
                scale(5),
                offscreen({
                  destroy: true
                }),
                "exbullet",
              ]);
            }
          }
          onKeyPress("r", exAtk);


          // CAMERA
          setCamScale(1);
          // camera follow
          player.onUpdate(() => {
            setCamPos(player.pos);
          })

          //Updates the timer and if the player doesn't get to the end at a certain time, they lose
          onUpdate(() => {
            // timer logic
            timeLeft -= dt();
            timer.text = timeLeft.toFixed(1);
            // lose check
            if (timeLeft <= 0) {
              go("lose");
            }
            //copied and pasted from above
            if (player.pos.y > height() + 250) {
              go("lose");
            }
          });

          //Collectables
          player.onCollide("pot", (item) => {
            destroy(item);
            play("drink");

            if (player.hp() < 3) {
              player.heal(1);
            }

            hPoint.text = "Health: " + player.hp();
          });

          player.onCollide("Bpot", (item) => {
            // collect logic
            destroy(item);
            play("drink");
            ene++;
            energyText.text = "Energy: " + ene.toString();
            //speed boost
            playerSpeed = BOOST_SPEED;
            boostActive = true;
            //boost timer
            wait(6, () => {
              playerSpeed = SPEED;
              boostActive = false;
            });
          });

          player.onCollide("enemy", () => {
            if (tDamage) {
              tDamage = false;
              player.hurt(1);
              hPoint.text = "Health: " + player.hp();
              if (player.hp() <= 0) {
                go("lose");
              }
              wait(1, () => {
                tDamage = true;
              });
            }
          });

          //Bullet and enemy collision
          onCollide("bullet", "enemy", (bullet, enemy) => {
            // projectile collision
            destroy(bullet);
            destroy(enemy);
          });
          onCollide("exbullet", "enemy", (bullet, enemy) => {
            destroy(enemy);
          });

          //Transition
          const fade = add([
            rect(width(), height()),
            pos(0, 0),
            color(BLACK),
            opacity(0),
            fixed(),
          ]);

          //Lvl Exit; change later
          player.onCollide("levelExit", () => {
            // level transition
            tween(
              0,
              1,
              0.5,
              (value) => {
                fade.opacity = value;
              },
              easings.linear);
            wait(0.5, () => {
              spawnSide = "left";
              go("level3")
            });
          });
        });

        //Start of Scene 3
        scene("level3", () => {
          cLevel = "level3";
          setGravity(640);
          tDamage = true;
          let facing = RIGHT;

          //adds background
          add([
            sprite("bg3"),
            pos(0, 0),
            scale(15),
            fixed(),
          ]);

          //Shows how much energy you have
          const energyText = add([
            text("Energy: " + ene.toString(), {
              size: 24,
            }),
            pos(24, 55),
            color(BLUE),
            fixed(),
            z(100, )
          ]);

          const timer = add([
            text(timeLeft.toFixed(0)),
            pos(width() - 24, 24),
            anchor("topright"),
            color(GREEN),
            fixed(),
            z(100),
          ]);

          //Adds player sprite to the game
          player = add([
            sprite("wizard"),
            pos(100, height() - 160),
            anchor("center"),
            area(),
            scale(2),
            body({
              jumpForce: JUMP_FORCE,
            }),
            doubleJump(),
            health(3),
          ]);
          const hPoint = add([
            text("Health: " + player.hp(), {
              size: 24,
            }),
            pos(24, 25),
            color(RED),
            fixed(),
            z(10)
          ]);
          //player.play("run");

          //Lvl Exit
          const levelExit = add([
            sprite("portal"),
            // rect(30, 140),
            pos(4800, height() - 500),
            area(),
            scale(10),
            //color(GREEN),
            "levelExit"
          ]);

          //Platform Setting
          makePlatform(0, height() - 80, 180);
          makePlatform(300, height() - 220, 100);
          makePlatform(600, height() - 350, 100);
          makePlatform(900, height() - 230, 90);
          makePlatform(1200, height() - 400, 100);
          MovingP(1500, height() - 280, 1400, 1800);
          makePlatform(1900, height() - 420, 90);
          makePlatform(2200, height() - 280, 90);
          MovingP(2500, height() - 400, 2400, 2800);
          makePlatform(2900, height() - 500, 90);
          makePlatform(3200, height() - 350, 90);
          makePlatform(3500, height() - 480, 90);
          MovingP(3800, height() - 300, 3700, 4100);
          makePlatform(4200, height() - 450, 90);
          makePlatform(4500, height() - 300, 100);
          makePlatform(4800, height() - 180, 250);


          //Collectibles
          //Health pots
          spawnPot(1050, height() - 460);
          spawnPot(3800, height() - 540);

          //Energy pots
          spawnBPot(1950, height() - 540);
          spawnBPot(4250, height() - 310);

          //ENEMIES get rid of later
          spawnEnemyWave(4500);

          //Player Controls
          onButtonDown("moveRight", () => {
            // move right
            player.move(playerSpeed, 0);
            facing = RIGHT;
            player.flipX = true;
            playSoundEffect();
            player.play("run");
          });

          onButtonDown("moveLeft", () => {
            // move left
            player.move(-playerSpeed, 0);
            facing = LEFT;
            player.flipX = false;
            playSoundEffect();
            player.play("run");
          });

          onButtonDown("moveUp", () => {
            // jump logic
            player.doubleJump();
          });

          //Projectile
          function shoot () {
            add([
              sprite("knife"),
              pos(player.pos),
              anchor("center"),
              area(),
              move(facing, 500),
              offscreen({
                destroy: true
              }),
              "bullet",
            ]);
          }
          onKeyPress("f", shoot);

          function exAtk () {
            if (ene >= 3) {
              ene -= 3;
              energyText.text = "Energy: " + ene.toString();

              add([
                sprite("knife"),
                pos(player.pos),
                anchor("center"),
                area(),
                move(facing, 500),
                scale(5),
                offscreen({
                  destroy: true
                }),
                "exbullet",
              ]);
            }
          }
          onKeyPress("r", exAtk);

          //Cannon Creation
          spawnCannon(600, height() - 1000);
          spawnCannon(1500, height() - 1000);
          spawnCannon(2500, height() - 1000);
          spawnCannon(3500, height() - 1000);
          spawnCannon(4300, height() - 1000);


          player.onCollide("star", (star) => {
            destroy(star);

            if (tDamage) {
              tDamage = false;
              player.hurt(1);
              hPoint.text = "Health: " + player.hp();
              if (player.hp() <= 0) {
                go("lose");
              }
              wait(1, () => {
                tDamage = true;
              });
            }
          });

          // CAMERA
          setCamScale(1);
          // camera follow
          player.onUpdate(() => {
            setCamPos(player.pos);
          })

          //Updates the timer and if the player doesn't get to the end at a certain time, they lose
          onUpdate(() => {
            // timer logic
            timeLeft -= dt();
            timer.text = timeLeft.toFixed(1);
            // lose check
            if (timeLeft <= 0) {
              go("lose");
            }
            //copied and pasted from above
            if (player.pos.y > height() + 250) {
              go("lose");
            }
          });

          //Collectables
          player.onCollide("pot", (item) => {
            destroy(item);
            play("drink");

            if (player.hp() < 3) {
              player.heal(1);
            }

            hPoint.text = "Health: " + player.hp();
          });

          player.onCollide("Bpot", (item) => {
            // collect logic
            destroy(item);
            play("drink");
            ene++;
            energyText.text = "Energy: " + ene.toString();
            //speed boost
            playerSpeed = BOOST_SPEED;
            boostActive = true;
            //boost timer
            wait(6, () => {
              playerSpeed = SPEED;
              boostActive = false;
            });
          });

          player.onCollide("enemy", () => {
            if (tDamage) {
              tDamage = false;
              player.hurt(1);
              hPoint.text = "Health: " + player.hp();
              if (player.hp() <= 0) {
                go("lose");
              }
              wait(1, () => {
                tDamage = true;
              });
            }
          });

          //Bullet and enemy collision
          onCollide("bullet", "enemy", (bullet, enemy) => {
            // projectile collision
            destroy(bullet);
            destroy(enemy);
          });
          onCollide("exbullet", "enemy", (bullet, enemy) => {
            destroy(enemy);
          });

          //Transition
          const fade = add([
            rect(width(), height()),
            pos(0, 0),
            color(BLACK),
            opacity(0),
            fixed(),
          ]);

          //Lvl Exit; change later
          player.onCollide("levelExit", () => {
            // level transition
            tween(
              0,
              1,
              0.5,
              (value) => {
                fade.opacity = value;
              },
              easings.linear);
            wait(0.5, () => {
              spawnSide = "left";
              go("level1")
            });
          });
        });


        //Win Scene
        scene("win", (finalScore) => {
          add([
            text("You WIN!", {
              size: 32,
            }),
            pos(center()),
            anchor("center"),
            color(BLACK)
          ]);
          add([
            text("Press ENTER to play again"),
            pos(center().add(0, 120)),
            anchor("center"),
            color(BLACK),
          ]);
          onKeyPress("enter", () => {
            gameScore = 0;
            timeLeft = 180;
            go("level1");
          });
        });

        //Lose scene
        scene("lose", () => {
          add([
            sprite("death", {
              width: width(),
              height: height(),
            }),
            pos(0, 0),
            fixed(),

          ]);

          add([
            text("YOU LOSE", {
              size: 48,
            }),
            pos(center()),
            anchor("center"),
            color(RED),
          ]);
          add([
            text("Press ENTER to play again"),
            pos(center().add(0, 120)),
            anchor("center"),
            color(RED),
          ]);
          onKeyPress("enter", () => {
            //gameScore = 0;
            timeLeft = 180;
            ene = 0;
            hth = 0;
            go(cLevel);
          });
        });

        go("instructions");

        play("bgm", {
          volume: 0.4,
          loop: true
        });
      });