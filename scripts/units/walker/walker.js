// Walker: first behavior step — constrain actual movement to one axis.
// Coded by jinx and revised by V.S.
//
// The HJSON content name is prefixed by mod.hjson's name:
// template-dir-unit-walker
// note from v: ↑ tf does that mean j?

var walkerContentName = "template-dir-unit-walker";
var walkerTypeRef = null;

function getWalkerType(){
    if(walkerTypeRef != null) return walkerTypeRef;
    walkerTypeRef = Vars.content.getByName(ContentType.unit, walkerContentName);
    if(walkerTypeRef != null){
        Log.info("[Directional Unit] Walker type found: " + walkerTypeRef.name);
    }
    return walkerTypeRef;
}

Log.info("[Directional Unit] walker.js loaded");

// Run after unit/controller updates each tick. Keep only the larger velocity
// component so a Walker cannot physically travel diagonally.
Events.run(Trigger.update, function(){
    var walkerType = getWalkerType();
    if(walkerType == null) return;

    Groups.unit.each(function(unit){
        if(unit.type != walkerType) return;

        var vx = unit.vel.x;
        var vy = unit.vel.y;

        // Ignore near-stationary drift; otherwise retain the dominant axis.
        if(Math.abs(vx) < 0.001 && Math.abs(vy) < 0.001) return;

        if(Math.abs(vx) >= Math.abs(vy)){
            unit.vel.y = 0;
        }else{
            unit.vel.x = 0;
        }
    });
});
