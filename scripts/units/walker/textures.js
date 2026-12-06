// ============================================
// WALKER DIRECTIONAL ANIMATION & WEAPON AIMING
// coded mostly by V.S.
// Mindustry V8 / Build 160.8
// ============================================

var walkerAnimationInitialized = false;

Events.run(Trigger.update, function(){

    if(walkerAnimationInitialized) return;

    var walkerType = null;

    Vars.content.getBy(ContentType.unit).each(function(type){
        if(type.name.endsWith("-walker")){
            walkerType = type;
        }
    });

    if(walkerType == null) return;

    walkerAnimationInitialized = true;

    var spritePrefix = walkerType.name; // e.g. "template-dir-unit-walker"

    var directions = ["up", "down", "left", "right"];
    var frames = {};
    var weaponSprites = {};
    var spritesFound = true;

    for(var d = 0; d < directions.length; d++){
        var direction = directions[d];
        frames[direction] = [];

        // 1. Load 4 walking frames per direction: walker-[direction]-[1-4]
        for(var i = 1; i <= 4; i++){
            var regionName = spritePrefix + "-" + direction + "-" + i;
            var region = Core.atlas.find(regionName);

            if(!region.found()){
                Log.err("[Walker Animation] Missing: " + regionName);
                spritesFound = false;
            }
            frames[direction].push(region);
        }

        // 2. Load 1 weapon aiming sprite per direction: walker-[direction]-gun
        var wRegionName = spritePrefix + "-" + direction + "-gun";
        var wRegion = Core.atlas.find(wRegionName);
        if(!wRegion.found()){
            Log.err("[Walker Animation] Missing weapon sprite: " + wRegionName);
            spritesFound = false;
        }
        weaponSprites[direction] = wRegion;
    }

    if(!spritesFound){
        Log.err("[Walker Animation] Missing sprites. Animation disabled.");
        return;
    }

    // Helper: Converts any angle (0-360) into a cardinal direction & snapped angle
    function getCardinalAim(angle){
        var a = Mathf.mod(angle, 360);
        if(a >= 45 && a < 135) return { dir: "up", snapAngle: 90 };
        if(a >= 135 && a < 225) return { dir: "left", snapAngle: 180 };
        if(a >= 225 && a < 315) return { dir: "down", snapAngle: 270 };
        return { dir: "right", snapAngle: 0 };
    }

    var animationAbility = extend(Ability, {

        display: false,

        created: function(unit){
            this.animDirection = "down";
            this.animFrame = 1;
            this.animTimer = 0;
            this.aimDirection = "down";
            this.isAiming = false;
        },

        update: function(unit){
            // --- WALKING LOGIC ---
            var vx = unit.vel.x;
            var vy = unit.vel.y;
            var speed = unit.vel.len();

            if(speed >= 0.02){
                var direction;
                if(Math.abs(vx) >= Math.abs(vy)){
                    direction = vx >= 0 ? "right" : "left";
                }else{
                    direction = vy >= 0 ? "up" : "down";
                }

                if(direction != this.animDirection){
                    this.animDirection = direction;
                    this.animFrame = 1;
                    this.animTimer = 0;
                }

                var maxSpeed = Math.max(unit.type.speed, 0.001);
                var speedScale = Math.min(speed / maxSpeed, 1.5);

                this.animTimer += Time.delta * speedScale * 0.14;

                while(this.animTimer >= 1){
                    this.animTimer -= 1;
                    this.animFrame++;
                    if(this.animFrame > 4){
                        this.animFrame = 1;
                    }
                }
            }

            // --- WEAPON SNAPPING & STATE LOGIC ---
            unit.rotation = 0;
            this.isAiming = false;

            if(unit.mounts.length > 0){
                var mount = unit.mounts[0];

                // Active when shooting, holding trigger, or charging
                if(unit.isShooting || mount.shoot || mount.charge > 0){
                    this.isAiming = true;
                    var targetWorldAngle = Angles.angle(unit.x, unit.y, mount.aimX, mount.aimY);
                    var cardinal = getCardinalAim(targetWorldAngle);
                    this.aimDirection = cardinal.dir;

                    // Snap weapon angle so projectiles & ShapePart fire in 4 directions
                    mount.rotation = cardinal.snapAngle - unit.rotation;
                }else{
                    // Align inactive weapon with walking direction
                    var dirAngles = { right: 0, up: 90, left: 180, down: 270 };
                    var snapAngle = dirAngles[this.animDirection];
                    this.aimDirection = this.animDirection;
                    mount.rotation = snapAngle - unit.rotation;
                }
            }
        },

        draw: function(unit){
            Draw.color();

            if(this.isAiming && unit.mounts.length > 0){
                // 1. SHOOTING/CHARGING: Draw ONLY the 1-frame weapon sprite (hides walking sprite)
                var aimDir = this.aimDirection || "down";
                var wRegion = weaponSprites[aimDir];

                Draw.rect(wRegion, unit.x, unit.y);
            }else{
                // 2. IDLE/WALKING: Draw ONLY the 4-frame walking sprite (hides weapon sprite)
                var direction = this.animDirection || "down";
                var frame = this.animFrame || 1;
                var bodyRegion = frames[direction][frame - 1];

                Draw.rect(bodyRegion, unit.x, unit.y);
            }

            Draw.reset();
        }
    });


    walkerType.abilities.add(animationAbility);
    walkerType.drawBody = false;

    Log.info("[Walker Animation] Successfully initialized!");
});

