//Created by Jason C, Joseph V, Marcos M, Zach R

nn.on("load", () => {
  kaplay({
    // Keyboard button setup
    buttons: {
      moveUp: {
        keyboard: ["up", "w"],
        gamepad: "south",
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
      atk: {
        keyboard: ["f"],
        gamepad: "rtrigger",
      },
      bigAtk: {
        keyboard: ["r"],
        gamepad: "rshoulder",
      },
      enter: {
        keyboard: ["enter"],
        gamepad: "west",
      }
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
  let timeLeft = 200;
  let healthText = 0;
  let energyText = 0;
  let hth = 0;
  let ene = 0;
  let spawnSide = "left";
  let hPoint;
  let player;
  let tDamage = true;
  let cLevel = "level 1";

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
  //Boss
  loadSprite("boss", "assets/BOSS.png", {
    sliceX: 2,
    sliceY: 2,
    anims: {
      idle: {
        from: 0,
        to: 3,
        loop: true,
        speed: 5,
      }
    }
  });
  //Boss Projectile
  loadSprite("bossAttack", "assets/BOSSATTACK.png");
  //Platform
  loadSprite("ground", "assets/platform.png");
  //Backgrounds
  loadSprite("bg", "assets/game_bg.png");
  loadSprite("bg2", "assets/cave_bg.png");
  loadSprite("bg3", "assets/forest.png");
  loadSprite("death", "assets/ls.gif");
  loadSprite("winbg", "assets/confetti.jpg");
  //hud
  loadSprite("hud", "assets/ui_board.png");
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
  loadSound(
    "shot", "assets/pew.mp3"
  );
  loadSound(
    "Bigshot", "assets/awp.mp3"
  );
  loadSound(
    "portal", "assets/portal.mp3"
  );
  loadSound(
    "winSound", "assets/win.mp3"
  );
  loadMusic(
    "bgm", "assets/bgmusic.mp3"
  );
  loadMusic("bgm2", "assets/bgm_2.mp3");
  loadMusic("bgm3", "assets/bgm_3.mp3");
  loadMusic("bgm4", "assets/boss.mp3");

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
    //made direction set to 1 for one way
    let dir = 1;
    //updates every time when the position is moved 
    platform.onUpdate(() => {
      platform.pos.x += 100 * dir * dt();
      //if statement that makes it so that if the platform goes beyond a certain set boundary on rLim, it will move the other way; vice versa
      if (platform.pos.x >= rLim) {
        dir = -1;
      }
      if (platform.pos.x <= lLim) {
        dir = 1;
      }
    });

  }
  //same code above but it just moves vertically by changing the y value
  function MovingPVert (x, y) {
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
    //made a direction for the intital movement
    let dir = 1;
    //updates the y coords everytime the position moves
    platform.onUpdate(() => {
      platform.pos.y += 50 * dir * dt();
      //if statement where if the height goes below a limit, it changes the other direction; vice versa
      if (platform.pos.y >= height() - 150) {
        dir = -1;
      }
      if (platform.pos.y <= height() - 400) {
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

  //Spawns in the enemies in a set wave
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
      scale(3),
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
      text("Night Of The Mage", {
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
    add([
      text("MOVEMENT", {
        size: 22
      }),
      pos(center().x, 155),
      anchor("center"),
      color(YELLOW),
      fixed(),
    ]);

    add([
      text("use left joystick to move right and left", {
        size: 16
      }),
      pos(center().x, 180),
      anchor("center"),
      color(WHITE),
      fixed(),
    ]);

    add([
      text("Press B to jump", {
        size: 16
      }),
      pos(center().x, 200),
      anchor("center"),
      color(WHITE),
      fixed(),
    ]);

    add([
      text("use wasd keys to move, space to (double) jump", {
        size: 16
      }),
      pos(center().x, 225),
      anchor("center"),
      color(WHITE),
      fixed(),
    ]);

    //spells
    add([
      text("SPELLS", {
        size: 22
      }),
      pos(center().x, 255),
      anchor("center"),
      color(YELLOW),
      fixed(),
    ]);

    add([
      text("Press F to shoot spell", {
        size: 16
      }),
      pos(center().x, 280),
      anchor("center"),
      color(WHITE),
      fixed(),
    ]);

    add([
      text("Use The Right Trigger to shoot spells and R button to Use your Big Spell", {
        size: 16
      }),
      pos(center().x, 305),
      anchor("center"),
      color(WHITE),
      fixed(),
    ]);

    add([
      text("Press R after collecting 3 blue potions for bigger spell", {
        size: 16
      }),
      pos(center().x, 330),
      anchor("center"),
      color(WHITE),
      fixed(),
    ]);

    //potions
    add([
      text("POTIONS", {
        size: 22
      }),
      pos(center().x, 365),
      anchor("center"),
      color(YELLOW),
      fixed(),
    ]);

    add([
      text("collect blue poitions to increase speed", {
        size: 16
      }),
      pos(center().x, 390),
      anchor("center"),
      color(WHITE),
      fixed(),
    ]);

    add([
      text("collect red potions to increase health", {
        size: 16
      }),
      pos(center().x, 410),
      anchor("center"),
      color(WHITE),
      fixed(),
    ]);

    //goal
    add([
      text("GOAL", {
        size: 22
      }),
      pos(center().x, 435),
      anchor("center"),
      color(YELLOW),
      fixed(),
    ]);

    add([
      text("reach the portal to advance to next level", {
        size: 16
      }),
      pos(center().x, 460),
      anchor("center"),
      color(WHITE),
      fixed(),
    ]);

    add([
      text("watch timer or you will LOSE!", {
        size: 16
      }),
      pos(center().x, 485),
      anchor("center"),
      color(WHITE),
      fixed(),
    ]);

    //start
    add([
      text("Press Y or enter to start", {
        size: 24
      }),
      pos(center().x, height() - 40),
      anchor("center"),
      color(YELLOW),
      fixed(),
    ]);
    onButtonPress("enter", () => {
      go("level 1");
    });
  });

  //1st level
  scene("level 1", () => {
    cLevel = "level 1";
    setGravity(640);
    tDamage = true;
    let facing = RIGHT;

    bgm = play("bgm", {
      volume: 0.4,
      loop: true
    });

    //adds background
    add([
      sprite("bg"),
      pos(0, 0),
      scale(20),
      fixed(),
    ]);

    //adds HUD
    add([
      sprite("hud"),
      scale(1),
      pos(0, -30),
      fixed(),
      z(2)
    ]);

    //Shows what level you are on
    add([
      text(cLevel, {
        size: 24,
      }),
      pos(10, 110),
      color(WHITE),
      fixed(),
      z(100),
    ]);

    //Adds player sprite to the game
    player = add([
      sprite("wizard"),
      pos(100, height() - 160),
      anchor("center"),
      area(),
      scale(3),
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
      text("Energy  " + ene.toString(), {
        size: 24,
      }),
      pos(20, 60),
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
      text("Health  " + player.hp(), {
        size: 24,
      }),
      pos(20, 20),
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
    makePlatform(0, height() - 80);
    makePlatform(420, height() - 170);
    makePlatform(880, height() - 260);
    makePlatform(1220, height() - 170);
    makePlatform(1470, height() - 280);
    makePlatform(1930, height() - 190);
    makePlatform(2390, height() - 300);
    makePlatform(2850, height() - 200);
    makePlatform(3300, height() - 290);
    makePlatform(3770, height() - 200);


    //Collectibles
    //Health pots
    spawnPot(1360, height() - 180);
    spawnPot(1550, height() - 330);

    //Energy pots
    spawnBPot(600, height() - 220);
    spawnBPot(1300, height() - 220);
    spawnBPot(2000, height() - 240);
    spawnBPot(2900, height() - 250);

    // ENEMIES get rid of later nvm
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

    onGamepadStick("left", (stick) => {
      if (stick.x > 0.2) {
        player.move(playerSpeed, 0);
        facing = RIGHT;
        player.flipX = true;
        playSoundEffect();
        player.play("run");
      }

      if (stick.x < -0.2) {
        player.move(-playerSpeed, 0);
        facing = LEFT;
        player.flipX = false;
        playSoundEffect();
        player.play("run");
      }
    });

    onButtonPress("moveUp", () => {
      // jump logic
      player.doubleJump();
    });

    //Projectile
    function shoot () {
      play("shot");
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
    onButtonPress("atk", shoot);

    //creates a big projectile that takes 3 energy
    function exAtk () {
      //if the energy is greater than or equal to 3, the player can press r to shoot a big bolt and subtracts 3 after
      if (ene >= 3) {
        ene -= 3;
        energyText.text = "Energy  " + ene.toString();
        play("Bigshot");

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
    onButtonPress("bigAtk", exAtk);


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
      if (player.pos.y > height() + 500) {
        go("lose");
      }
    });


    //Collectables
    player.onCollide("pot", (item) => {
      // collect logic
      destroy(item);
      play("drink");
      //Allows the player to heal until they reach 3 health
      if (player.hp() < 5) {
        player.heal(1);
      }
      hPoint.text = "Health  " + player.hp();
    });

    player.onCollide("Bpot", (item) => {
      // collect logic
      destroy(item);
      play("drink");
      ene++;
      energyText.text = "Energy  " + ene.toString();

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
        hPoint.text = "Health  " + player.hp();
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
      play("portal");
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
        go("level 2")
      });
    });
  });

  //Start of Scene 2
  scene("level 2", () => {
    cLevel = "level 2";
    setGravity(640);
    tDamage = true;
    let facing = RIGHT;
    bgm.stop();
    bgm = play("bgm2", {
      volume: 0.4,
      loop: true
    });

    //adds background
    add([
      sprite("bg2"),
      pos(0, 0),
      scale(15),
      fixed(),
    ]);

    //Shows what level you are on
    add([
      text(cLevel, {
        size: 24,
      }),
      pos(10, 110),
      color(WHITE),
      fixed(),
      z(100),
    ]);
    
    //adds HUD
    add([
      sprite("hud"),
      scale(1),
      pos(0, -30),
      fixed(),
      z(2)
    ]);


    //Shows how much energy you have
    const energyText = add([
      text("Energy  " + ene.toString(), {
        size: 24,
      }),
      pos(20, 60),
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
      scale(3),
      body({
        jumpForce: JUMP_FORCE,
      }),
      doubleJump(),
      health(4),
    ]);
    const hPoint = add([
      text("Health  " + player.hp(), {
        size: 24,
      }),
      pos(20, 20),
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
    makePlatform(0, height() - 80);
    makePlatform(450, height() - 220);
    makePlatform(900, height() - 340);
    MovingPVert(1300, height() - 280);
    makePlatform(1750, height() - 430);
    makePlatform(2150, height() - 500);
    makePlatform(2600, height() - 430);
    makePlatform(3050, height() - 330);
    MovingPVert(3500, height() - 400);
    makePlatform(3900, height() - 260);
    makePlatform(4350, height() - 150);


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

    onGamepadStick("left", (stick) => {
      if (stick.x > 0.2) {
        player.move(playerSpeed, 0);
        facing = RIGHT;
        player.flipX = true;
        playSoundEffect();
        player.play("run");
      }

      if (stick.x < -0.2) {
        player.move(-playerSpeed, 0);
        facing = LEFT;
        player.flipX = false;
        playSoundEffect();
        player.play("run");
      }
    });

    onButtonPress("moveUp", () => {
      // jump logic
      player.doubleJump();
    });

    //Projectile
    function shoot () {
      play("shot");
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
    onButtonPress("atk", shoot);
    
    //basically the same thing as shoot but if you get 3 energy, it will shoot a big atk which will wipe out the crowd;
    function exAtk () {
      //if statements removes 3 energy if used
      if (ene >= 3) {
        ene -= 3;
        energyText.text = "Energy  " + ene.toString();
        play("Bigshot");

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
    onButtonPress("bigAtk", exAtk);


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
      if (player.pos.y > height() + 500) {
        go("lose");
      }
    });

    //Collectables
    player.onCollide("pot", (item) => {
      destroy(item);
      play("drink");

      if (player.hp() < 5) {
        player.heal(1);
      }

      hPoint.text = "Health  " + player.hp();
    });

    player.onCollide("Bpot", (item) => {
      // collect logic
      destroy(item);
      play("drink");
      ene++;
      energyText.text = "Energy  " + ene.toString();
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
        hPoint.text = "Health  " + player.hp();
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
      play("portal");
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
        go("level 3")
      });
    });
  });

  //Start of Scene 3
  scene("level 3", () => {
    cLevel = "level 3";
    setGravity(640);
    tDamage = true;
    let facing = RIGHT;

    bgm.stop();
    bgm = play("bgm3", {
      volume: 0.4,
      loop: true
    });

    //adds background
    add([
      sprite("bg3"),
      pos(0, 0),
      scale(15),
      fixed(),
    ]);

    //Shows what level you are on
    add([
      text(cLevel, {
        size: 24,
      }),
      pos(10, 110),
      color(WHITE),
      fixed(),
      z(100),
    ]);
    
    //adds HUD
    add([
      sprite("hud"),
      scale(1),
      pos(0, -30),
      fixed(),
      z(2)
    ]);
    
    

    //Shows how much energy you have
    const energyText = add([
      text("Energy  " + ene.toString(), {
        size: 24,
      }),
      pos(20, 60),
      color(BLUE),
      fixed(),
      z(100)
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
      scale(3),
      body({
        jumpForce: JUMP_FORCE,
      }),
      doubleJump(),
      health(4),
    ]);
    const hPoint = add([
      text("Health  " + player.hp(), {
        size: 24,
      }),
      pos(20, 20),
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
    makePlatform(0, height() - 80);
    makePlatform(450, height() - 220);
    MovingPVert(900, height() - 230);
    makePlatform(1200, height() - 400);
    MovingP(1500, height() - 280, 1500, 1800);
    makePlatform(1900, height() - 420);
    MovingP(2300, height() - 400, 2400, 2800);
    makePlatform(2900, height() - 500);
    MovingPVert(3300, height() - 350);
    MovingP(3600, height() - 300, 3600, 4100);
    makePlatform(4200, height() - 450);
    makePlatform(4500, height() - 300);
    makePlatform(4800, height() - 180);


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

    onGamepadStick("left", (stick) => {
      if (stick.x > 0.2) {
        player.move(playerSpeed, 0);
        facing = RIGHT;
        player.flipX = true;
        playSoundEffect();
        player.play("run");
      }

      if (stick.x < -0.2) {
        player.move(-playerSpeed, 0);
        facing = LEFT;
        player.flipX = false;
        playSoundEffect();
        player.play("run");
      }
    });

    onButtonPress("moveUp", () => {
      // jump logic
      player.doubleJump();
    });

    //Projectile
    function shoot () {
      play("shot");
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
    onButtonPress("atk", shoot);

    function exAtk () {
      if (ene >= 3) {
        ene -= 3;
        energyText.text = "Energy  " + ene.toString();
        play("Bigshot");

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
    onButtonPress("bigAtk", exAtk);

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
        hPoint.text = "Health  " + player.hp();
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
      if (player.pos.y > height() + 500) {
        go("lose");
      }
    });

    //Collectables
    player.onCollide("pot", (item) => {
      destroy(item);
      play("drink");

      if (player.hp() < 5) {
        player.heal(1);
      }

      hPoint.text = "Health  " + player.hp();
    });

    player.onCollide("Bpot", (item) => {
      // collect logic
      destroy(item);
      play("drink");
      ene++;
      energyText.text = "Energy  " + ene.toString();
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
        hPoint.text = "Health  " + player.hp();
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
      play("portal");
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
        go("level 4")
      });
    });
  });

  //LEVEL4 SCENE 4 
  //yayyy boss lvl
  scene("level 4", () => {
    cLevel = "level 4";
    setGravity(640);
    let facing = RIGHT;
    tDamage = true;
    bgm.stop();
    bgm = play("bgm4", {
      volume: 0.4,
      loop: true
    });
    //cavebackground
    add([
      sprite("bg2", {
        width: width(),
        height: height(),
      }),
      pos(0, 0),
      fixed(),
    ]);

    //Shows what level you are on
    add([
      text(cLevel, {
        size: 24,
      }),
      pos(10, 110),
      color(WHITE),
      fixed(),
      z(100),
    ]);
    
    //adds HUD
    add([
      sprite("hud"),
      scale(1),
      pos(0, -30),
      fixed(),
      z(2)
    ]);

    //wizard player
    player = add([
      sprite("wizard"),
      pos(100, height() - 160),
      anchor("center"),
      area(),
      scale(3),
      body({
        jumpForce: JUMP_FORCE,
      }),
      doubleJump(),
      health(4),
    ]);

    //energy thing
    const energyText = add([
      text("Energy  " + ene.toString(), {
        size: 24,
      }),
      pos(20, 60),
      color(BLUE),
      fixed(),
      z(100),
    ]);

    //Player health
    const hPoint = add([
      text("Health: " + player.hp(), {
        size: 24,
      }),
      pos(20, 20),
      color(RED),
      fixed(),
      z(100),
    ]);

    //platform Setting
    //created a floor across the entire screen

    for (let x = 0; x < width(); x += 232) {
      makePlatform(x, height() - 80);
    }

    //Elevated platforms
    makePlatform(50, height() - 220);
    makePlatform(width() / 2 - 116, height() - 350);
    makePlatform(width() - 282, height() - 220);

    //Collectibles

    //Health pots
    spawnPot(100, height() - 252);
    spawnPot(width() - 100, height() - 252);

    //Energy pots
    spawnBPot(220, height() - 252);
    spawnBPot(width() / 2, height() - 382);
    spawnBPot(width() - 220, height() - 252);

    //Health pots
    player.onCollide("pot", (item) => {
      destroy(item);
      play("drink");

      if (player.hp() < 5) {
        player.heal(1);
      }

      hPoint.text = "Health  " + player.hp();
    });

    //Energy pots
    player.onCollide("Bpot", (item) => {
      destroy(item);
      play("drink");

      ene++;
      energyText.text = "Energy  " + ene.toString();

      //Speed boost
      playerSpeed = BOOST_SPEED;
      boostActive = true;

      wait(6, () => {
        playerSpeed = SPEED;
        boostActive = false;
      });
    });

    //Adds the boss
    const boss = add([
      sprite("boss"),
      pos(width() - 180, height() - 350),
      anchor("center"),
      area(),
      scale(2.5),
      health(12),
      "boss",
    ]);

    boss.play("idle");

    //Makes the boss float
    boss.onUpdate(() => {
      boss.pos.y = height() - 350 + Math.sin(time() * 2) * 20;
    });
    //makes the boss float around the arena
    boss.onUpdate(() => {
      boss.pos.x = width() / 2 + Math.cos(time() * 0.6) * Math.max(0, width() / 2 - 180);

      boss.pos.y = height() - 350 + Math.sin(time() * 0.6) * 45;
    });

    //ref + also remembered how to do this from the swift project,  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/sin
    //https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/cos
    //boss health bar title
    add([
      text("BOSS HEALTH", {
        size: 24,
      }),
      pos(width() / 2, 25),
      anchor("center"),
      color(WHITE),
      fixed(),
      z(100),
    ]);

    //background of health bar
    add([
      rect(300, 20),
      pos(width() / 2 - 150, 50),
      color(BLACK),
      fixed(),
      z(100),
    ]);

    //red health bar
    const bossBar = add([
      rect(300, 20),
      pos(width() / 2 - 150, 50),
      color(RED),
      fixed(),
      z(101),
    ]);

    //player Controls
    onButtonDown("moveRight", () => {
      player.move(playerSpeed, 0);
      facing = RIGHT;
      player.flipX = true;
      playSoundEffect();
    });

    onButtonDown("moveLeft", () => {
      player.move(-playerSpeed, 0);
      facing = LEFT;
      player.flipX = false;
      playSoundEffect();
    });

    onGamepadStick("left", (stick) => {
      if (stick.x > 0.2) {
        player.move(playerSpeed, 0);
        facing = RIGHT;
        player.flipX = true;
        playSoundEffect();
        player.play("run");
      }

      if (stick.x < -0.2) {
        player.move(-playerSpeed, 0);
        facing = LEFT;
        player.flipX = false;
        playSoundEffect();
        player.play("run");
      }
    });

    onButtonPress("moveUp", () => {
      player.doubleJump();
    });

    //projectile
    function shoot () {
      play("shot");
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

    onButtonPress("atk", shoot);

    //enhanced attack
    function exAtk () {
      if (ene >= 3) {
        ene -= 3;
        energyText.text = "Energy  " + ene.toString();
        play("Bigshot");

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

    onButtonPress("bigAtk", exAtk);

    //player damage
    function damagePlayer () {
      if (tDamage) {
        tDamage = false;
        player.hurt(1);
        hPoint.text = "Health  " + player.hp();
        if (player.hp() <= 0) {
          go("lose");
          return;
        }
        wait(1, () => {
          tDamage = true;
        });
      }
    }

    //boss Projectile
    function shootBoss () {
      if (!boss.exists() || boss.hp() <= 0) {
        return;
      }

      let direction = player.pos.sub(boss.pos).unit();

      add([
        sprite("bossAttack"),
        pos(boss.pos),
        anchor("center"),
        area(),
        scale(1.5),
        move(direction, 210),
        offscreen({
          destroy: true
        }),
        "bossBullet",
      ]);
    }

    //boss shoots every 1 second
    loop(1, () => {
      shootBoss();
    });

    //projectile damages the player
    player.onCollide("bossBullet", (bullet) => {
      destroy(bullet);
      damagePlayer();
    });
    //touching the boss damages the player
    player.onCollideUpdate("boss", () => {
      damagePlayer();
    });

    //normal spell damages boss
    onCollide("bullet", "boss", (bullet, boss) => {
      destroy(bullet);
      boss.hurt(1);
    });

    //enhanced spell damages boss
    onCollide("exbullet", "boss", (bullet, boss) => {
      destroy(bullet);
      boss.hurt(3);
    });

    //updates boss health bar
    boss.onUpdate(() => {
      bossBar.width = 300 * Math.max(0, boss.hp()) / 12;

      if (boss.hp() <= 0) {
        go("win");
      }
    });


    //Camera stays in place
    setCamScale(1);
    setCamPos(center());

    //Keeps the player inside the screen
    player.onUpdate(() => {
      player.pos.x = clamp(player.pos.x, 20, width() - 20);
    });
  });


  //Win Scene
  scene("win", (finalScore) => {
    if (bgm) {
      bgm.stop();
    }
    play("winSound");
    add([
      sprite("winbg", {
        width: width(),
        height: height(),
      }),
      pos(0, 0),
      fixed(),

    ]);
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
    onButtonPress("enter", () => {
      gameScore = 0;
      timeLeft = 200;
      go("level 1");
    });
  });

  //Lose scene
  scene("lose", () => {
    if (bgm) {
      bgm.stop();
    }
    play("dead");
    add([
      sprite("death", {
        width: width(),
        height: height(),
      }),
      pos(0, 0),
      fixed(),

    ]);

    add([
      text("YOU DIED", {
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
    onButtonPress("enter", () => {
      ene = 0;
      hth = 0;
      timeLeft = 200;
      go(cLevel);
    });
  });

  go("instructions");

});