# Run with godot --headless --script camera_check.gd
extends SceneTree
func _init():
    var pivot = Node3D.new()
    root.add_child(pivot)
    var arm = SpringArm3D.new()
    pivot.add_child(arm)
    arm.spring_length = 5.4
    arm.add_child(Camera3D.new())
    for delta in [Vector2.ZERO,Vector2(310,250),Vector2(-800,-400),Vector2(40,1900)]:
        var yaw = -delta.x * 0.004
        var pitch = clampf(0.34 + delta.y*0.003,0.025,1.16)
        pivot.rotation = Vector3(-pitch,yaw,0)
        var expected = Vector3(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch))
        if pivot.transform.basis.z.distance_to(expected) > 0.00001:
            quit(1)
            return
        var forward = -pivot.transform.basis.z
        forward.y = 0
        if forward.normalized().distance_to(Vector3(-sin(yaw),0,-cos(yaw))) > 0.00001:
            quit(2)
            return
    print("Camera orbit and planar movement verified in Godot")
    quit()
