"""Models and renders the two little dolls of Nidhi that stand beside the cake and the servers.

pip install bpy==5.3.1 numpy pillow scikit-image
python art/doll.py <baker|programmer> <output.png> [quality]
"""

import math
import sys
from pathlib import Path

import numpy as np

who, OUT = sys.argv[1:3]
Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
# The materials, berries, cream and lights are the cake's own.
sys.argv = ["cake.py", "cake", "dark" if who == "programmer" else "sweet", OUT, str(Q)]
cake = (Path(__file__).parent / "cake.py").read_text()
exec(cake[: cake.index("samples, size = 32")])
from skimage.measure import marching_cubes

V = np.array


def ell(p, c, r):
    q = [(p[i] - c[i]) for i in range(3)]
    k0 = np.sqrt(sum((q[i] / r[i]) ** 2 for i in range(3)))
    k1 = np.sqrt(sum((q[i] / r[i] ** 2) ** 2 for i in range(3))) + 1e-9
    return k0 * (k0 - 1) / k1


def cap(p, a, b, ra, rb=None):
    rb = ra if rb is None else rb
    a, b = V(a, float), V(b, float)
    d = b - a
    h = np.clip(sum((p[i] - a[i]) * d[i] for i in range(3)) / (d @ d + 1e-12), 0, 1)
    return np.sqrt(sum((p[i] - a[i] - h * d[i]) ** 2 for i in range(3))) - (ra + (rb - ra) * h)


def tube(p, pts, r):
    return np.minimum.reduce([cap(p, pts[i], pts[i + 1], r) for i in range(len(pts) - 1)])


def box(p, c, h, r):
    q = [np.abs(p[i] - c[i]) - h[i] + r for i in range(3)]
    return np.sqrt(sum(np.maximum(v, 0) ** 2 for v in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r


def su(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def ss(a, b, k):
    return -su(-a, b, k)


def lathe(p, prof, c=(0, 0), wave=0, n=0):
    z, r = zip(*prof)
    x, y = p[0] - c[0], p[1] - c[1]
    rho = np.hypot(x, y)
    R = np.interp(p[2], z, r)
    if n:
        R = R + wave * np.cos(np.arctan2(y, x) * n) * np.clip((max(z) - p[2]) / (max(z) - min(z)), 0, 1)
    return np.maximum((rho - R) * 0.8, np.maximum(min(z) - p[2], p[2] - max(z)))


ROOT = bpy.data.objects.new("root", None)
bpy.context.collection.objects.link(ROOT)


def mesh(fn, lo, hi, mat, res=0.011):
    ax = [np.arange(lo[i], hi[i] + res, res) for i in range(3)]
    p = np.meshgrid(*ax, indexing="ij")
    v, f, _, _ = marching_cubes(fn(p), 0, spacing=(res,) * 3)
    v = v + V(lo)
    m = bpy.data.meshes.new("part")
    m.from_pydata(v.tolist(), [], f[:, ::-1].tolist())
    m.shade_smooth()
    o = bpy.data.objects.new("part", m)
    m.materials.append(mat)
    bpy.context.collection.objects.link(o)
    o.parent = ROOT
    s = o.modifiers.new("s", "SMOOTH")
    s.iterations = 4
    s.factor = 0.5
    return o


def glow(name, c, k):
    m = material(name, (0, 0, 0) if False else tuple(v * 0.2 for v in c), 0.4)
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Emission Color"].default_value = (*c, 1)
    b.inputs["Emission Strength"].default_value = k
    return m


PINK = (0.9, 0.16, 0.36)


def group(fn, centre, scale, turn=(0, 0, 0)):
    """Everything fn makes, scaled and turned about one point."""
    from mathutils import Euler, Matrix, Vector

    before = set(bpy.data.objects)
    fn()
    e = bpy.data.objects.new("g", None)
    bpy.context.collection.objects.link(e)
    e.matrix_world = Matrix.Translation(centre) @ Euler(turn).to_matrix().to_4x4() @ Matrix.Scale(scale, 4) @ Matrix.Translation(-Vector(centre))
    e.parent = ROOT
    for o in bpy.data.objects:
        if o not in before and o is not e and (o.parent is None or o.parent is ROOT):
            o.parent = e


def ringlet(path, R, pitch, thick, m, seed):
    r = np.random.default_rng(seed)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
    L = d[-1]
    n = int(L / pitch * 16)
    t = np.linspace(0, L, n)
    P = np.stack([np.interp(t, d, path[:, i]) for i in range(3)], 1)
    T = np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    u = np.cross(T, [0.31, 0.9, 0.2])
    u /= np.linalg.norm(u, axis=1)[:, None]
    w = np.cross(T, u)
    g = np.clip((t - 0.22) / 0.45, 0, 1)
    ph = r.uniform(0, 6.28) + r.choice([-1, 1]) * t / pitch * math.tau
    P = P + (u * np.cos(ph)[:, None] + w * np.sin(ph)[:, None]) * (R * g * (1 - 0.25 * (t / L) ** 3))[:, None]
    c = bpy.data.curves.new("curl", "CURVE")
    c.dimensions = "3D"
    c.bevel_depth = thick
    c.bevel_resolution = 5
    c.use_fill_caps = True
    sp = c.splines.new("POLY")
    sp.points.add(n - 1)
    for q, p, x in zip(sp.points, P, t / L):
        q.co = (*p, 1)
        q.radius = float(min(1, 0.55 + x * 3) * (1 - 0.75 * max(0, (x - 0.8) / 0.2) ** 2))
    sp.use_smooth = True
    c.materials.append(m)
    o = bpy.data.objects.new("curl", c)
    bpy.context.collection.objects.link(o)


def doll(coder):
    skin = material("skin", (0.47, 0.205, 0.105), 0.45, 0.28, (1, 0.4, 0.25), 0.045, coat=0.12)
    hair = material("hair", (0.020, 0.0085, 0.006), 0.40, coat=0.12)

    def head(p):
        d = su(ell(p, (0, 0, 2.02), (0.375, 0.345, 0.345)), ell(p, (0, -0.045, 1.845), (0.325, 0.285, 0.215)), 0.13)
        return su(d, ell(p, (0, -0.335, 1.845), (0.024, 0.026, 0.019)), 0.035)

    def sy(x, z):
        ys = np.linspace(-0.5, 0, 1501)
        d = head([np.full(1501, x), ys, np.full(1501, z)])
        return ys[np.argmax(d < 0)]

    def face():
        dark = material("eye", (0.010, 0.004, 0.003), 0.22)
        brown = material("iris", (0.125, 0.042, 0.016), 0.22)
        white = glow("hl", (1, 1, 1), 1.1)
        sclera = material("sclera", (0.86, 0.80, 0.78), 0.35)
        blush = material("blush", (0.66, 0.17, 0.135), 0.55, 0.2)
        mouth = material("mouth", (0.16, 0.012, 0.018), 0.35)
        tooth = material("tooth", (0.92, 0.88, 0.84), 0.25, coat=0.4)
        tongue = material("tongue", (0.62, 0.13, 0.15), 0.4)
        for q in (dark, brown, sclera):
            q.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.08
        mesh(head, (-0.45, -0.42, 1.55), (0.45, 0.42, 2.42), skin, 0.0095)
        for s in (-1, 1):
            x = s * 0.150
            z = 1.925
            y = sy(x, z)

            def onface(p, cx, cz, rx, rz, out):
                return np.maximum(head(p) - out, ell(p, (cx, sy(cx, cz), cz), (rx, 0.09, rz)))

            box_ = ((x - 0.12, y - 0.09, z - 0.13), (x + 0.12, y + 0.10, z + 0.13))
            mesh(lambda p: onface(p, x + s * 0.006, z, 0.076, 0.088, 0.004), *box_, sclera, 0.004)
            mesh(lambda p: onface(p, x - s * 0.002, z, 0.063, 0.083, 0.010), *box_, dark, 0.004)
            mesh(
                lambda p: np.maximum(onface(p, x - s * 0.002, z - 0.022, 0.050, 0.056, 0.0135), -ell(p, (x - s * 0.002, y, z + 0.012), (0.036, 0.09, 0.044))),
                *box_,
                brown,
                0.0035
            )
            for dx, dz, q in ((-0.022, 0.034, 0.0185), (0.022, -0.036, 0.010), (0.026, 0.012, 0.006)):
                mesh(
                    lambda p: onface(p, x + dx, z + dz, q, q * 1.1, 0.0165),
                    (x + dx - 0.03, y - 0.06, z + dz - 0.03),
                    (x + dx + 0.03, y + 0.05, z + dz + 0.03),
                    white,
                    0.0022,
                )
            arc = lambda cx, cz, w, h, a0, a1, off, n=13: [
                (cx + s * w * math.cos(t), sy(cx + s * w * math.cos(t), cz + h * math.sin(t)) - off, cz + h * math.sin(t)) for t in np.linspace(a0, a1, n)
            ]
            lash = arc(x + s * 0.004, z, 0.078, 0.090, 0.18, 2.75, 0.006)
            e = [lash[0], lash[1], lash[2]]

            def lashes(p):
                d = tube(p, lash, 0.0105)
                for q, (dx, dz) in zip(e, ((0.040, 0.016), (0.040, 0.034), (0.030, 0.044))):
                    d = np.minimum(d, cap(p, q, (q[0] + s * dx, q[1] - 0.008, q[2] + dz), 0.0095, 0.003))
                return d

            mesh(lashes, (x - 0.15, -0.45, z - 0.02), (x + 0.15, -0.1, z + 0.17), dark, 0.004)
            brow = arc(x + s * 0.006, z + 0.112, 0.074, 0.040, 0.45, 2.5, 0.0, 11)
            mesh(
                lambda p: np.minimum.reduce([cap(p, brow[i], brow[i + 1], 0.0085 + 0.0007 * i, 0.0092 + 0.0007 * i) for i in range(10)]),
                (x - 0.13, -0.45, z + 0.08),
                (x + 0.13, -0.1, z + 0.21),
                hair,
                0.0045,
            )
            bx = s * 0.238
            bz = 1.795
            mesh(
                lambda p: np.maximum(head(p) - 0.0022, ell(p, (bx, sy(bx, bz), bz), (0.052, 0.06, 0.034))),
                (bx - 0.08, -0.42, bz - 0.06),
                (bx + 0.08, 0, bz + 0.06),
                blush,
                0.0045,
            )
        # a wide open smile
        zc = 1.782

        def smile(p, out, w, h):
            up = zc + 0.55 * p[0] ** 2 * 4
            return np.maximum(np.maximum(head(p) - out, p[1]), np.maximum(((p[0] / w) ** 2 + (np.minimum(p[2] - up, 0) / h) ** 2 - 1) * h * 0.5, p[2] - up))

        mb = ((-0.13, -0.42, 1.68), (0.13, -0.15, 1.86))
        mesh(lambda p: smile(p, 0.0030, 0.092, 0.066), *mb, mouth, 0.0035)
        mesh(lambda p: np.maximum(smile(p, 0.0055, 0.082, 0.060), (zc + 2.2 * p[0] ** 2 - 0.022) - p[2]), *mb, tooth, 0.003)
        mesh(lambda p: np.maximum(smile(p, 0.0050, 0.080, 0.058), ell(p, (0, -0.3, zc - 0.066), (0.045, 0.2, 0.026))), *mb, tongue, 0.003)

        # hair: a smooth crown with a middle part, then ringlets all round
        def crown(p):
            d = ell(p, (0, 0.035, 2.045), (0.415, 0.39, 0.375)) + 0.0028 * np.sin(np.arctan2(p[2] - 1.95, np.abs(p[0]) + 0.02) * 40 + p[1] * 6)
            d = su(d, ell(p, (0, 0.14, 1.85), (0.36, 0.28, 0.28)), 0.08)
            d = d + 0.016 * np.exp(-((p[0] / 0.012) ** 2)) * (p[2] > 2.0) * (p[1] < 0.2) * 0.6
            a_ = ell(p, (-0.10, -0.42, 1.90), (0.262, 0.36, 0.325))
            b_ = ell(p, (0.10, -0.42, 1.90), (0.262, 0.36, 0.325))
            return ss(d, su(a_, b_, 0.07), 0.025)

        mesh(crown, (-0.5, -0.45, 1.5), (0.5, 0.5, 2.5), hair, 0.0085)
        rr = np.random.default_rng(5)

        def fall(phi, s, z_end, off, start):
            th = np.linspace(start, math.radians(93), 26)
            q = np.stack([s * np.sin(phi) * np.sin(th) * (0.415 + off), 0.035 - np.cos(phi) * np.sin(th) * (0.39 + off), 2.045 + np.cos(th) * (0.375 + off)], 1)
            e = q[-1]
            z = np.linspace(e[2], z_end, 22)[1:]
            u = (e[2] - z) / (e[2] - z_end)
            out = 0.085 * np.sin(u * 2.4)
            return np.r_[q, np.stack([e[0] + s * np.sin(phi) * out, e[1] - np.cos(phi) * out * 0.6 - 0.03 * u, z], 1)]

        for s in (-1, 1):
            for layer, (cnt, off, ze) in enumerate(((13, 0.012, 1.32), (10, -0.03, 1.22))):
                for i in range(cnt):
                    phi = math.radians(56 + 124 * (i + 0.35 * layer) / (cnt - 1) + rr.uniform(-3, 3))
                    ringlet(
                        fall(min(phi, math.pi), s, ze + rr.uniform(-0.09, 0.10), off, math.radians(rr.uniform(34, 58) if layer == 0 else 70)),
                        rr.uniform(0.040, 0.056),
                        rr.uniform(0.125, 0.165),
                        rr.uniform(0.032, 0.041),
                        hair,
                        int(rr.integers(1e6)),
                    )
        if not coder:
            band = material("band", (0.84, 0.20, 0.32), 0.55, 0.1, bump=0.12, bump_scale=120)
            t = np.linspace(-1.42, 1.42, 40)
            arcp = [(0.452 * math.sin(q), -0.045 - 0.05 * math.cos(q), 2.03 + 0.408 * math.cos(q)) for q in t]
            mesh(
                lambda p: np.minimum.reduce([np.maximum(cap(p, arcp[i], arcp[i + 1], 0.034), np.abs(p[1] - (arcp[i][1])) - 0.030) for i in range(39)]),
                (-0.56, -0.2, 1.95),
                (0.56, 0.05, 2.56),
                band,
                0.008,
            )
            for s in (-1, 1):
                mesh(
                    lambda p: su(
                        ell(p, (0.27 + s * 0.085, -0.13, 2.435 + s * 0.0 - 0.02 * s), (0.085, 0.034, 0.066)),
                        ell(p, (0.27, -0.135, 2.435), (0.03, 0.034, 0.034)),
                        0.02,
                    )
                    + 0.004 * np.sin((p[2] - 2.435) * 70),
                    (0.27 - 0.2, -0.2, 2.32),
                    (0.27 + 0.2, -0.06, 2.55),
                    band,
                    0.0065,
                )
        else:
            black = material("blk", (0.014, 0.012, 0.016), 0.25, coat=0.5)
            pk = glow("hp", (1, 0.2, 0.45), 2.2)
            pad = material("pad", PINK, 0.6, 0.1)
            arcp = [(0.50 * math.cos(t), -0.02, 2.03 + 0.430 * math.sin(t)) for t in np.linspace(0, math.pi, 30)]
            mesh(lambda p: tube(p, arcp, 0.034), (-0.6, -0.1, 1.95), (0.6, 0.08, 2.6), black, 0.009)
            for s in (-1, 1):
                mesh(lambda p: ell(p, (s * 0.50, -0.04, 1.97), (0.050, 0.135, 0.145)), (s * 0.50 - 0.1, -0.2, 1.8), (s * 0.50 + 0.1, 0.12, 2.14), pad, 0.0075)
                mesh(
                    lambda p: ell(p, (s * 0.545, -0.04, 1.97), (0.050, 0.115, 0.125)),
                    (s * 0.545 - 0.1, -0.2, 1.8),
                    (s * 0.545 + 0.1, 0.12, 2.14),
                    black,
                    0.0075,
                )
                mesh(
                    lambda p: np.maximum(np.abs(np.hypot(p[1] + 0.04, p[2] - 1.97) - 0.066) - 0.011, np.abs(p[0] - s * 0.588) - 0.012),
                    (s * 0.58 - 0.04, -0.14, 1.87),
                    (s * 0.58 + 0.04, 0.06, 2.07),
                    pk,
                    0.005,
                )

    group(face, (0, 0, 1.60), 1.22)
    mesh(lambda p: cap(p, (0, 0.01, 1.38), (0, 0.0, 1.70), 0.078), (-0.12, -0.12, 1.3), (0.12, 0.12, 1.75), skin)

    def clothes_():
        # legs, shoes
        sock = material("sock", (0.86, 0.62, 0.62) if not coder else (0.012, 0.01, 0.012), 0.7, bump=0.2, bump_scale=90)
        shoe = material("shoe", (0.075, 0.022, 0.014) if not coder else PINK, 0.25, coat=0.6)
        sole = material("sole", (0.9, 0.78, 0.76), 0.5)
        for s in (-1, 1):
            x = s * 0.108
            mesh(
                lambda p: su(cap(p, (x, 0, 0.34), (x, 0, 0.85), 0.068, 0.088), ell(p, (x, 0.01, 0.36), (0.072, 0.074, 0.12)), 0.05),
                (x - 0.13, -0.13, 0.2),
                (x + 0.13, 0.13, 0.9),
                skin,
            )
            mesh(
                lambda p: np.maximum(
                    su(cap(p, (x, 0.005, 0.1), (x, 0, 0.4), 0.062, 0.078), ell(p, (x, 0.01, 0.36), (0.078, 0.08, 0.12)), 0.04) - 0.008,
                    p[2] - (0.33 if not coder else 0.52),
                ),
                (x - 0.13, -0.13, 0.05),
                (x + 0.13, 0.13, 0.56),
                sock,
            )
            h = 0.0 if not coder else 0.05
            mesh(
                lambda p: np.maximum(
                    su(ell(p, (x * 1.08, -0.075, 0.075 + h), (0.092, 0.155, 0.082)), cap(p, (x, 0.02, 0.09 + h), (x, 0.02, 0.13 + h * 1.6), 0.082), 0.05),
                    (0.035 + h) - p[2],
                ),
                (x - 0.15, -0.26, 0),
                (x + 0.15, 0.14, 0.36),
                shoe,
            )
            mesh(
                lambda p: np.maximum(ell(p, (x * 1.08, -0.065, 0.03), (0.10, 0.17, 0.2)), np.abs(p[2] - (0.022 + h / 2)) - (0.02 + h / 2)),
                (x - 0.15, -0.27, -0.01),
                (x + 0.15, 0.16, 0.12),
                sole,
                0.008,
            )
            if not coder:
                mesh(
                    lambda p: np.maximum(np.abs(ell(p, (x, -0.02, 0.14), (0.085, 0.095, 0.2))) - 0.007, np.abs(p[2] - 0.145) - 0.014),
                    (x - 0.13, -0.16, 0.1),
                    (x + 0.13, 0.12, 0.19),
                    shoe,
                    0.006,
                )
        if not coder:
            dress = material("dress", (0.80, 0.17, 0.27), 0.55, 0.1, bump=0.12, bump_scale=120)
            apron = material("apron", (0.93, 0.79, 0.74), 0.6, 0.1, bump=0.12, bump_scale=150)
            mesh(
                lambda p: su(
                    lathe(p, [(0.60, 0.47), (0.66, 0.455), (1.12, 0.17), (1.2, 0.165)], wave=0.03, n=14),
                    su(ell(p, (0, 0, 1.32), (0.185, 0.145, 0.19)), cap(p, (-0.13, 0, 1.42), (0.13, 0, 1.42), 0.08), 0.06),
                    0.05,
                ),
                (-0.6, -0.6, 0.55),
                (0.6, 0.6, 1.55),
                dress,
            )

            def ap(p):
                a = np.arctan2(p[0], -p[1])
                r = lathe(p, [(0.5, 0.50), (0.66, 0.47), (1.12, 0.185), (1.22, 0.18)], wave=0)
                sk = np.maximum(np.maximum(np.abs(r) - 0.011, np.abs(a) - 0.85), (0.72 + 0.028 * np.abs(np.sin(a * 8))) - p[2])
                bib = np.maximum(
                    np.maximum(
                        np.abs(su(ell(p, (0, 0, 1.32), (0.185, 0.145, 0.19)), cap(p, (-0.13, 0, 1.42), (0.13, 0, 1.42), 0.08), 0.06) - 0.012) - 0.009,
                        np.maximum(np.abs(p[0]) - 0.105, p[1]),
                    ),
                    np.maximum(p[2] - 1.42, 1.1 - p[2]),
                )
                return np.minimum(sk, bib)

            mesh(ap, (-0.6, -0.62, 0.6), (0.6, 0.3, 1.5), apron, 0.008)
            mesh(
                lambda p: np.maximum(np.abs(np.hypot(p[0] / 1.08, p[1]) - 0.176) - 0.014, np.abs(p[2] - 1.15) - 0.03),
                (-0.25, -0.25, 1.08),
                (0.25, 0.25, 1.22),
                apron,
                0.007,
            )
            for s in (-1, 1):
                mesh(
                    lambda p: np.minimum(ell(p, (s * 0.09, 0.21, 1.17), (0.09, 0.03, 0.055)), cap(p, (s * 0.02, 0.2, 1.14), (s * 0.07, 0.27, 0.9), 0.02, 0.03)),
                    (-0.25, 0.1, 0.8),
                    (0.25, 0.35, 1.3),
                    apron,
                    0.01,
                )
            cherry = material("pin", (0.5, 0.01, 0.04), 0.12, coat=1)
            A = [((-0.2, 0, 1.42), (-0.40, -0.06, 1.18), (-0.50, -0.30, 1.17)), ((0.2, 0, 1.42), (0.37, -0.08, 1.16), (0.32, -0.36, 1.12))]
            for (a, b, c), s in zip(A, (-1, 1)):
                mesh(
                    lambda p: su(su(cap(p, a, b, 0.06, 0.05), cap(p, b, c, 0.05, 0.042), 0.03), ell(p, c, (0.058, 0.055, 0.06)), 0.03),
                    (min(a[0], c[0], b[0]) - 0.1, -0.45, 1.05),
                    (max(a[0], c[0], b[0]) + 0.1, 0.12, 1.55),
                    skin,
                    0.009,
                )
                mesh(
                    lambda p: ell(p, (s * 0.235, 0, 1.41), (0.105, 0.1, 0.10)) + 0.006 * np.sin(np.arctan2(p[1], p[2] - 1.4) * 12),
                    (s * 0.235 - 0.14, -0.14, 1.27),
                    (s * 0.235 + 0.14, 0.14, 1.55),
                    dress,
                    0.009,
                )
            # whisk
            steelm = steel()
            wood = material("wood", (0.32, 0.13, 0.055), 0.4, coat=0.3)
            hx, hy, hz = -0.50, -0.325, 1.17
            mesh(
                lambda p: cap(p, (hx, hy, hz - 0.13), (hx - 0.01, hy, hz + 0.12), 0.021, 0.017),
                (hx - 0.05, hy - 0.05, hz - 0.18),
                (hx + 0.05, hy + 0.05, hz + 0.16),
                wood,
                0.005,
            )
            for k in range(5):
                t = k * math.pi / 5
                pts = [
                    (
                        hx - 0.01 + math.cos(t) * 0.078 * math.sin(u) ** 0.8 * (1 if v == 0 else -1),
                        hy + math.sin(t) * 0.078 * math.sin(u) ** 0.8 * (1 if v == 0 else -1),
                        hz + 0.12 + 0.30 * (1 - math.cos(u)) / 2,
                    )
                    for v, us in ((0, np.linspace(0, math.pi, 14)), (1, np.linspace(math.pi, 0, 14)))
                    for u in us
                ]
                cu = bpy.data.curves.new("w", "CURVE")
                cu.dimensions = "3D"
                cu.bevel_depth = 0.0042
                sp = cu.splines.new("POLY")
                sp.points.add(len(pts) - 1)
                for q, pt in zip(sp.points, pts):
                    q.co = (*pt, 1)
                o = bpy.data.objects.new("w", cu)
                cu.materials.append(steelm)
                bpy.context.collection.objects.link(o)
            # cupcake
            cx, cy, cz = 0.32, -0.39, 1.18
            case = material("case", (0.10, 0.03, 0.018), 0.6)
            mesh(
                lambda p: lathe(p, [(cz - 0.02, 0.07), (cz + 0.10, 0.105)], (cx, cy), 0) + 0.004 * np.cos(np.arctan2(p[1] - cy, p[0] - cx) * 24),
                (cx - 0.14, cy - 0.14, cz - 0.04),
                (cx + 0.14, cy + 0.14, cz + 0.13),
                case,
                0.005,
            )

            def sw(p):
                a = np.arctan2(p[1] - cy, p[0] - cx)
                q = p[2] - cz - 0.10
                return (np.hypot(p[0] - cx, p[1] - cy) - (0.115 * np.clip(1 - q / 0.2, 0, 1) ** 0.7 * (1 + 0.13 * np.cos(a * 6 + q * 34)))) * 0.6 + np.maximum(
                    -q, 0
                ) * 2

            mesh(sw, (cx - 0.16, cy - 0.16, cz + 0.08), (cx + 0.16, cy + 0.16, cz + 0.34), cream, 0.006)
            b = raspberry((cx, cy, cz + 0.285), 0.055, RED, 5, False)
        else:
            hood = material("hood", (0.022, 0.016, 0.02), 0.75, bump=0.25, bump_scale=110)
            trim = material("trim", PINK, 0.6, bump=0.15, bump_scale=120)
            black = material("blk", (0.012, 0.011, 0.014), 0.22, coat=0.5)
            mesh(lambda p: lathe(p, [(0.70, 0.36), (0.74, 0.355), (1.06, 0.2), (1.2, 0.18)], wave=0.03, n=18), (-0.5, -0.5, 0.66), (0.5, 0.5, 1.2), trim)
            mesh(
                lambda p: su(
                    su(ell(p, (0, 0, 1.18), (0.27, 0.215, 0.27)), ell(p, (0, 0, 1.36), (0.215, 0.16, 0.18)), 0.08),
                    cap(p, (-0.14, 0, 1.42), (0.14, 0, 1.42), 0.085),
                    0.06,
                ),
                (-0.4, -0.35, 0.85),
                (0.4, 0.35, 1.6),
                hood,
            )
            mesh(
                lambda p: su(
                    np.maximum(np.abs(ell(p, (0, 0.05, 1.50), (0.20, 0.19, 0.09))) - 0.03, -0.2 - p[1]), ell(p, (0, 0.17, 1.44), (0.17, 0.09, 0.13)), 0.05
                ),
                (-0.3, -0.25, 1.3),
                (0.3, 0.35, 1.65),
                hood,
            )
            for s in (-1, 1):
                mesh(
                    lambda p: cap(p, (s * 0.05, -0.175, 1.47), (s * 0.055, -0.225, 1.27), 0.0085),
                    (s * 0.05 - 0.04, -0.27, 1.2),
                    (s * 0.05 + 0.04, -0.1, 1.52),
                    trim,
                    0.004,
                )
                a, b, c = (s * 0.2, 0, 1.41), (s * 0.36, -0.06, 1.17), (s * 0.27, -0.36, 1.02)
                mesh(
                    lambda p: su(cap(p, a, b, 0.085, 0.082), cap(p, b, c, 0.082, 0.07), 0.04), (min(0, s * 0.5), -0.5, 0.9), (max(0, s * 0.5), 0.13, 1.55), hood
                )
                mesh(
                    lambda p: np.maximum(cap(p, (s * 0.29, -0.31, 1.05), c, 0.079, 0.079), 0 * p[0] - 1),
                    (min(0, s * 0.42), -0.5, 0.92),
                    (max(0, s * 0.42), -0.2, 1.16),
                    trim,
                    0.008,
                )
                mesh(
                    lambda p: ell(p, (s * 0.262, -0.43, 0.99), (0.05, 0.055, 0.055)),
                    (s * 0.262 - 0.08, -0.52, 0.9),
                    (s * 0.262 + 0.08, -0.34, 1.08),
                    skin,
                    0.007,
                )
            # laptop, screen to the viewer
            mesh(lambda p: box(p, (0, -0.45, 1.17), (0.27, 0.012, 0.18), 0.012), (-0.3, -0.5, 0.97), (0.3, -0.4, 1.37), black, 0.005)
            mesh(lambda p: box(p, (0, -0.56, 0.985), (0.27, 0.115, 0.012), 0.011), (-0.3, -0.7, 0.95), (0.3, -0.42, 1.02), black, 0.005)
            r = np.random.default_rng(4)
            cols = [glow("g1", (1, 0.2, 0.45), 3), glow("g2", (1, 0.72, 0.78), 2.2), glow("g3", (0.75, 0.42, 0.25), 2.2)]
            for i in range(9):
                x = -0.225 + 0.03 * [0, 1, 2, 2, 1, 1, 2, 1, 0][i]
                for w in r.uniform(0.04, 0.15, r.integers(1, 4)):
                    if x + w > 0.23:
                        break
                    bpy.ops.mesh.primitive_cube_add(size=1, location=(x + w / 2, -0.4635, 1.315 - 0.034 * i))
                    o = bpy.context.object
                    o.scale = (w, 0.002, 0.0125)
                    o.data.materials.append(cols[r.integers(3)])
                    x += w + 0.018
            for i in range(4):
                for j in range(11):
                    bpy.ops.mesh.primitive_cube_add(size=1, location=(-0.22 + 0.044 * j, -0.63 + 0.034 * i, 0.999))
                    o = bpy.context.object
                    o.scale = (0.036, 0.026, 0.006)
                    o.data.materials.append(trim if (i * 11 + j) % 9 == 4 else sole)

    group(clothes_, (0, 0, 1.56), 0.93)


doll(who == "programmer")
studio(who == "programmer")
for lamp in [o for o in bpy.data.objects if o.type == "LIGHT"]:
    lamp.location.z += 0.3
camera((0, -11.5, 2.3), (0, 0, 1.36), lens=126)
scene.render.engine = "CYCLES"
scene.cycles.samples = int(96 * Q)
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = 700, 1000
scene.view_settings.view_transform = "Filmic"
scene.view_settings.look = "Medium High Contrast"
scene.view_settings.exposure = 0.8 if who == "programmer" else 0.35  # She stands on a nearly black page.
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
