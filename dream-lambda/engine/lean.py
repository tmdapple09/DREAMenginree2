"""DREAM16_Joint.txt in Python: the same definitions under the same names, in the same order.

What Python needs that Lean does not. These are the only differences:
  * Numbers are floating point, and derivatives are exact ones found by the chain rule (JAX).
    As in Lean, x / 0 = 0, log 0 = 0 and log x = log |x|.
  * A function of time (a Pulse) is held as equal steps that repeat after T. For such pulses the
    Dyson series of equation 03 is exactly the ordered product of one exponential per step, and
    the integral in equation 02 is exactly a sum.
  * A function of place is held as a sum of waves (Wave). With even fields, equations 04-07 turn
    such sums into such sums, so nothing is lost.
  * The two measures (samples, latentBase) are finite, so their integrals are sums. The spike
    signals are boxes, so the integral in equation 15 is exact too.
  * The light in equation 16 is held on a ring of points and its slopes come from its Fourier
    series. Between the points that is an approximation, the only one here.
  * `stationary` in equation 02 is a statement about every allowed variation. A computer cannot
    check all of them; it reports the slopes along the chosen directions instead.
  * automatic, autoRun and DREAM pick their own budget by a search that Lean proves exists but
    cannot compute. DREAM16Joint is the same step with the budget given, and that is what runs.
"""
import functools
import math
import os
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, fields, replace
from typing import Any

import jax
import jax.numpy as jnp
import numpy as np
from jax.scipy.linalg import expm

jax.config.update("jax_enable_x64", True)


def struct(*fixed):
    """A Lean structure. Its functions stay as they are; its numbers can be differentiated."""
    def wrap(c):
        c = dataclass(frozen=True)(c)
        names = [f.name for f in fields(c)]
        return jax.tree_util.register_dataclass(c, [n for n in names if n not in fixed], [n for n in names if n in fixed])
    return wrap


def Log(x):
    return jnp.where(x == 0, 0.0, jnp.log(jnp.where(x == 0, 1.0, jnp.abs(x))))


def over(a, b):
    return jnp.where(b == 0, 0.0, a / jnp.where(b == 0, 1.0, b))


def normSq(z):
    return jnp.real(z) ** 2 + jnp.imag(z) ** 2


# ====================================================================== namespace DREAMLambda
MODES = jnp.array([-1.0, 0.0, 1.0])


@struct("real")
class Wave:
    """A function of place: a sum of waves, one coefficient for each."""
    c: Any
    real: bool = True

    def __call__(self, *place):
        v = self.c
        for t in reversed(jnp.concatenate(place)):
            v = v @ jnp.exp(1j * MODES * t)
        return jnp.real(v) if self.real else v


def hold(f, dims, real=True):
    """The Wave equal to f, found from its values on a grid."""
    g = 2 * jnp.pi * jnp.arange(3) / 3
    at = jnp.stack(jnp.meshgrid(*[g] * dims, indexing="ij"), -1).reshape(-1, dims)
    v = jax.vmap(f)(at).reshape((3,) * dims).astype(complex)
    F = jnp.exp(-1j * jnp.outer(MODES, g)) / 3
    for k in range(dims):
        v = jnp.moveaxis(jnp.tensordot(F, v, axes=(1, k)), 0, k)
    return Wave(v, real)


def pulse(u, T, t):
    """The value of a Pulse at time t."""
    n = u.shape[0]
    return u[jnp.clip(jnp.floor(jnp.mod(t, T) / T * n).astype(int), 0, n - 1)]


@struct("H", "T", "allowed")
class Quantum:
    rho: Any
    H: Any
    channels: Any
    initial: Any
    target: Any
    u: Any
    T: Any
    penalty: Any
    allowed: Any


@struct("field", "muN", "muP", "diffN", "diffP", "epsilon", "donors", "acceptors", "mass", "velocity")
class Device:
    charge: Any
    field: Any
    electrons: Any
    holes: Any
    muN: Any
    muP: Any
    diffN: Any
    diffP: Any
    generation: Any
    recombination: Any
    epsilon: Any
    phi: Any
    donors: Any
    acceptors: Any
    mass: Any
    vxc: Any
    psi: Any
    eigenvalue: Any
    distribution: Any
    velocity: Any
    collision: Any


@struct("drift", "noise", "density", "ode", "flow", "posterior", "likelihood", "prior")
class Learning:
    x: Any
    drift: Any
    noise: Any
    density: Any
    z: Any
    adjoint: Any
    thetaODE: Any
    thetaFlow: Any
    thetaVAE: Any
    phiVAE: Any
    ode: Any
    flow: Any
    samples: Any
    latentBase: Any
    posterior: Any
    likelihood: Any
    prior: Any


@struct("stimulus", "alphaM", "betaM", "window", "spikeI")
class Neuron:
    capacitance: Any
    stimulus: Any
    voltage: Any
    m: Any
    h: Any
    n: Any
    gNa: Any
    gK: Any
    gL: Any
    eNa: Any
    eK: Any
    eL: Any
    alphaM: Any
    betaM: Any
    window: Any
    spikeI: Any
    spikeJ: Any


@struct("delay")
class Optics:
    envelope: Any
    z: Any
    delay: Any
    beta2: Any
    beta3: Any
    gamma: Any
    loss: Any


@struct()
class Input:
    t: Any
    hbar: Any
    quantum: Any
    device: Any
    learning: Any
    neuron: Any
    light: Any


@dataclass(frozen=True)
class Control:
    objective: Any
    stationary: Any


def gradR(f, p, j):
    return jax.jvp(f, (p,), (jnp.eye(p.shape[0])[j],))[1]


gradC = gradR


def divR(v, p):
    return sum(gradR(lambda y: v(y)[j], p, j) for j in range(3))


def dyson(G, k, t, steps=4000):
    """The k-th term of the Dyson series, by its definition. Only used to check evolve."""
    s = (np.arange(steps) + 0.5) * t / steps
    g = np.stack([np.asarray(G(x)) for x in s])
    term = np.broadcast_to(np.eye(g.shape[1], dtype=complex), g.shape)
    for _ in range(k):
        f = np.einsum("tij,tjk->tik", g, term) * t / steps
        term = np.cumsum(f, 0) - f / 2
        last = np.sum(f, 0)
    return last if k else np.eye(g.shape[1], dtype=complex)


def lindblad(x):                                                                              # 01
    q = x.quantum
    H, r = q.H(pulse(q.u, q.T, x.t)), q.rho

    def dissipate(p):
        L, D = p[1], p[1].conj().T
        return p[0] * (L @ r @ D - 0.5 * (D @ L @ r + r @ (D @ L)))
    return (-1j / x.hbar) * (H @ r - r @ H) + sum(dissipate(p) for p in q.channels)


def optimal(x, U):                                                                            # 02
    q = x.quantum

    def J(u):
        amplitude = jnp.sum(jnp.conj(q.target) * (U(u) @ q.initial))
        return normSq(amplitude) - q.penalty * jnp.sum(normSq(u)) * q.T / u.shape[0]
    return Control(J, lambda vs: [jax.grad(lambda e: J(q.u + e * v))(0.0) for v in vs])


def evolve(x):                                                                                # 03
    def U(u):
        q, n = x.quantum, u.shape[0]
        steps = jax.vmap(lambda a: expm((-1j / x.hbar) * q.H(a) * (q.T / n)))(u)
        return _ordered(steps)
    return U


def _ordered(steps):
    P = jnp.eye(steps.shape[1], dtype=steps.dtype)
    for k in range(steps.shape[0]):
        P = steps[k] @ P
    return P


def currents(x):                                                                              # 04
    b = x.device

    def jn(r):
        return jnp.stack([b.charge * b.muN(r) * b.electrons(r) * b.field(r)[j]
                          + b.charge * b.diffN(r) * gradR(b.electrons, r, j) for j in range(3)])

    def jp(r):
        return jnp.stack([b.charge * b.muP(r) * b.holes(r) * b.field(r)[j]
                          - b.charge * b.diffP(r) * gradR(b.holes, r, j) for j in range(3)])
    return jn, jp


def balance(x, jn):                                                                           # 05
    b = x.device

    def dn(r):
        return divR(jn, r) / b.charge + b.generation(r) - b.recombination(r)

    def residual(r):
        return (divR(lambda y: jnp.stack([b.epsilon(y) * gradR(b.phi, y, j) for j in range(3)]), r)
                + b.charge * (b.holes(r) - b.electrons(r) + b.donors(r) - b.acceptors(r)))
    return dn, residual


def eigenResidual(x, i, r):                                                                   # 06
    b = x.device
    psi = Wave(b.psi[i], False)
    lap = sum(gradC(lambda y: gradC(psi, y, j) / b.mass(y), r, j) for j in range(3))
    potential = -b.charge * b.phi(r) + b.vxc(r) - b.eigenvalue[i]
    return (-(x.hbar ** 2) / 2) * lap + potential * psi(r)


def transport(x, r, k):                                                                       # 07
    b = x.device
    return (b.collision(r, k)
            - sum(b.velocity(k)[j] * gradR(lambda y: b.distribution(y, k), r, j) for j in range(3))
            + (b.charge / x.hbar) * sum(b.field(r)[j] * gradR(lambda y: b.distribution(r, y), k, j) for j in range(3)))


def forward(x):                                                                               # 08
    a = x.learning
    return lambda dt, dW: a.drift(a.x, x.t) * dt + a.noise(x.t) * dW


def backward(x, fwd):                                                                         # 09
    a = x.learning
    score = jax.grad(lambda y: Log(a.density(x.t, y)))(a.x)
    return lambda dt, dWbar: fwd(dt, dWbar) - a.noise(x.t) ** 2 * score * dt


def neural(x):                                                                                # 10
    a = x.learning
    v, pull = jax.vjp(lambda y: a.ode(a.thetaODE, y, x.t), a.z)
    return v, -pull(a.adjoint)[0]


def matching(x):                                                                              # 11
    a = x.learning
    w, ts, x0s, x1s = a.samples

    def cost(t, x0, x1):
        xt = (1 - t) * x0 + t * x1
        return jnp.sum((a.flow(a.thetaFlow, xt, t) - (x1 - x0)) ** 2)
    return jnp.sum(w * jax.vmap(cost)(ts, x0s, x1s))


def elboFn(x):                                                                                # 12
    a = x.learning
    w, zs = a.latentBase

    def one(z):
        q = a.posterior(a.phiVAE, z, a.x)
        return q * Log(a.likelihood(a.thetaVAE, a.x, z)), q * Log(over(q, a.prior(z)))
    fit, cost = jax.vmap(one)(zs)
    return jnp.sum(w * fit) - jnp.sum(w * cost)


def voltage(x):                                                                               # 13
    b = x.neuron
    return (b.stimulus(x.t) - b.gNa * b.m ** 3 * b.h * (b.voltage - b.eNa)
            - b.gK * b.n ** 4 * (b.voltage - b.eK) - b.gL * (b.voltage - b.eL)) / b.capacitance


def gate(x):                                                                                  # 14
    b = x.neuron
    return b.alphaM(b.voltage) * (1 - b.m) - b.betaM(b.voltage) * b.m


def plasticity(x):                                                                            # 15
    # spikeJ is a list of boxes [from, to]; window is a function together with its exact integral.
    b = x.neuron
    begin, end = b.spikeJ
    return b.spikeI(x.t) * jnp.sum(b.window[1](x.t - begin) - b.window[1](x.t - end))


def _slope(f, k):
    n = f.shape[0]
    w = jnp.fft.fftfreq(n, 1.0 / n)
    if k % 2:
        w = jnp.where(jnp.abs(w) == n / 2, 0.0, w)
    return jnp.fft.ifft((1j * w) ** k * jnp.fft.fft(f))


def optical(x):                                                                               # 16
    # at every delay at once: entry i is the equation with delay := point i
    b = x.light
    a = b.envelope
    return (1j * b.gamma * normSq(a) * a - b.loss / 2 * a
            - 1j * b.beta2 / 2 * _slope(a, 2) + b.beta3 / 6 * _slope(a, 3))


@dataclass(frozen=True)
class Diagnostics:
    propagator: Any
    control: Any
    electronCurrent: Any
    holeCurrent: Any
    poissonResidual: Any
    eigenResidual: Any
    flowLoss: Any
    evidenceLowerBound: Any


@struct("diagnostics")
class Whole:
    """DREAMLambda.State"""
    input: Any
    reverseTime: Any
    reversePosition: Any
    synapticWeight: Any
    diagnostics: Any = None


@struct()
class Step:
    dt: Any
    dtReverse: Any
    dz: Any
    dW: Any
    dWbar: Any
    controlRate: Any
    controlDirections: Any
    flowRate: Any
    vaeRate: Any


def DREAM16(F01, F02, F03, F04, F05, F06, F07, F08, F09, F10, F11, F12, F13, F14, F15, F16):
    def function(h, s):
        x = s.input
        q, b, a, v, o = x.quantum, x.device, x.learning, x.neuron, x.light
        U = F03(x)
        J = F02(x, U)
        j = F04(x)
        bal = F05(x, j[0])
        nn = F10(x)
        xr = replace(x, t=s.reverseTime, learning=replace(a, x=s.reversePosition))
        uNext = q.u + h.controlRate * sum(
            jax.grad(lambda e: J.objective(q.u + e * d))(0.0) * d for d in h.controlDirections)
        lossFlow = lambda th: F11(replace(x, learning=replace(a, thetaFlow=th)))
        elboTheta = lambda th: F12(replace(x, learning=replace(a, thetaVAE=th)))
        elboPhi = lambda ph: F12(replace(x, learning=replace(a, phiVAE=ph)))
        qNext = replace(q, rho=q.rho + h.dt * F01(x), u=uNext)
        bNext = replace(b, electrons=hold(lambda r: b.electrons(r) + h.dt * bal[0](r), 3),
                        distribution=hold(lambda y: b.distribution(y[:3], y[3:]) + h.dt * F07(x, y[:3], y[3:]), 6))
        aNext = replace(a, x=a.x + F08(x)(h.dt, h.dW), z=a.z + h.dt * nn[0], adjoint=a.adjoint + h.dt * nn[1],
                        thetaFlow=a.thetaFlow - h.flowRate * jax.grad(lossFlow)(a.thetaFlow),
                        thetaVAE=a.thetaVAE + h.vaeRate * jax.grad(elboTheta)(a.thetaVAE),
                        phiVAE=a.phiVAE + h.vaeRate * jax.grad(elboPhi)(a.phiVAE))
        vNext = replace(v, voltage=v.voltage + h.dt * F13(x), m=v.m + h.dt * F14(x))
        oNext = replace(o, z=o.z + h.dz, envelope=o.envelope + h.dz * F16(x))
        xNext = replace(x, t=x.t + h.dt, quantum=qNext, device=bNext, learning=aNext, neuron=vNext, light=oNext)
        return Whole(xNext, s.reverseTime + h.dtReverse,
                     s.reversePosition + F09(xr, F08(xr))(h.dtReverse, h.dWbar),
                     s.synapticWeight + h.dt * F15(x),
                     Diagnostics(U, J, j[0], j[1], bal[1], lambda i, r: F06(x, i, r), F11(x), F12(x)))
    return function


generatedEquation = DREAM16(lindblad, optimal, evolve, currents, balance, eigenResidual, transport, forward,
                            backward, neural, matching, elboFn, voltage, gate, plasticity, optical)


@struct("row", "col", "axis", "level", "coord")
class Coupling:
    row: Any
    col: Any
    site: Any
    momentum: Any
    axis: Any
    level: Any
    coord: Any
    gain: Any
    modeShape: Any
    direction: Any
    scale: Any
    targetPower: Any
    rate: Any


@struct()
class LinkedState:
    system: Any
    bias: Any
    weights: Any


def opticalPower(s):
    return normSq(s.input.light.envelope[s.input.light.delay])


def read16(c, s, y):
    x, u, m = y.input, s.input.quantum.u, y.diagnostics
    if m is None:
        return jnp.zeros(16)
    return jnp.stack([
        jnp.imag(x.quantum.rho[c.row, c.col]), m.control.objective(u), normSq(m.propagator(u)[c.row, c.col]),
        m.electronCurrent(c.site)[c.axis] - m.holeCurrent(c.site)[c.axis], x.device.electrons(c.site),
        normSq(m.eigenResidual(c.level, c.site)), x.device.distribution(c.site, c.momentum),
        x.learning.x[c.coord], y.reversePosition[c.coord], x.learning.z[c.coord], m.flowLoss,
        m.evidenceLowerBound, x.neuron.voltage, x.neuron.m, y.synapticWeight, opticalPower(y)])


def driveAmplitude(F, c, h, s):
    y = F(h, s.system)
    v = read16(c, s.system, y)
    dz = y.input.learning.z[c.coord] - s.system.input.learning.z[c.coord]
    return s.bias + dz + jnp.sum(s.weights * (c.scale * v))


def drivePulse(F, c, h, s):
    return s.system.input.quantum.u + driveAmplitude(F, c, h, s) * c.direction


def drivenState(F, c, h, s):
    y, x = s.system, s.system.input
    return replace(y, input=replace(x, quantum=replace(x.quantum, u=drivePulse(F, c, h, s))))


def quantumSignal(F, c, h, s):
    return jnp.imag(F(h, drivenState(F, c, h, s)).input.quantum.rho[c.row, c.col])


def coupledInput(F, c, h, s):
    y = drivenState(F, c, h, s)
    x, o, a = y.input, y.input.light, quantumSignal(F, c, h, s)
    return replace(y, input=replace(x, light=replace(o, envelope=o.envelope + c.gain * a * c.modeShape)))


def jointOutput(F, c, h, s):
    return F(h, coupledInput(F, c, h, s))


def feedbackLoss(F, c, h):
    return lambda s: (opticalPower(jointOutput(F, c, h, s)) - c.targetPower) ** 2


def replaceLearning(s, a):
    y = s.system
    return replace(s, system=replace(y, input=replace(y.input, learning=a)))


def _links(J, c, h, s, loss):
    """The body connect and withJoint share: every weight moves down the slope of the one error."""
    y = J(c, h, s)
    x, a, b = y.input, s.system.input.learning, y.input.learning
    names = ("thetaODE", "thetaFlow", "thetaVAE", "phiVAE")

    def whole(r, w, th):
        return loss(replaceLearning(replace(s, bias=r, weights=w), replace(a, **dict(zip(names, th)))))
    dBias, dWeights, dTh = jax.grad(whole, (0, 1, 2))(s.bias, s.weights, tuple(getattr(a, n) for n in names))
    b1 = replace(b, **{n: getattr(b, n) - c.rate * d for n, d in zip(names, dTh)})
    return LinkedState(replace(y, input=replace(x, learning=b1)), s.bias - c.rate * dBias, s.weights - c.rate * dWeights)


def connect(F):
    return lambda c, h, s: _links(lambda c, h, s: jointOutput(F, c, h, s), c, h, s, feedbackLoss(F, c, h))


connectedEquation = connect(generatedEquation)


# ====================================================================== namespace DREAMRewrite
@dataclass(frozen=True)
class Executable:
    solve: Any
    propose: Any


@dataclass(frozen=True)
class Kernel:
    decode: Any
    loss: Any
    valid: Any
    keeps: Any
    cover: Any


@dataclass(frozen=True)
class Version:
    live: Any
    history: Any = ()


def Better(k, p, q):
    return bool(k.loss(q) < k.loss(p) and k.valid(q) and k.keeps(p, q))


def seek(k, p, xs):
    for q in xs:
        if Better(k, p, q):
            return q
    return None


def Phi(k):
    def find(p, x, y):
        q = seek(k, p, k.decode(p).propose(x, y))
        return q if q is not None else seek(k, p, k.cover(k.loss(p)))
    return find


def install(s, q):
    return Version(q, (s.live, *s.history))


def undo(s):
    return Version(s.history[0], s.history[1:]) if s.history else s


def step(k):
    def go(s, x):
        q = Phi(k)(s.live, x, k.decode(s.live).solve(x))
        return s if q is None else install(s, q)
    return go


def advance(k):
    def go(z):
        s = step(k)(z[0], z[1])
        return s, k.decode(s.live).solve(z[1])
    return go


def orbit(k, z, n):
    for _ in range(n):
        z = advance(k)(z)
    return z


# ======================================================================= namespace DREAMFusion
def share(f, g):
    return lambda x: (lambda u: g(u, u))(f(x))


def sharedJoint(F):
    def joint(c, h, s):
        def body(y, probe):
            x, o = y.input, y.input.light
            a = jnp.imag(F(h, probe).input.quantum.rho[c.row, c.col])
            return F(h, replace(y, input=replace(x, light=replace(o, envelope=o.envelope + c.gain * a * c.modeShape))))
        return share(lambda s: drivenState(F, c, h, s), body)(s)
    return joint


def withJoint(J):
    return lambda c, h, s: _links(J, c, h, s, lambda v: (opticalPower(J(c, h, v)) - c.targetPower) ** 2)


@dataclass(frozen=True)
class Paths:
    original: Any
    shared: Any


def pack(F):
    """Both bodies, compiled. What a state carries on is its numbers; the diagnostics are read
    while they are made."""
    done = lambda f: jax.jit(lambda c, h, s: (lambda y: replace(y, system=replace(y.system, diagnostics=None)))(f(c, h, s)))
    return Paths(done(connect(F)), done(withJoint(sharedJoint(F))))


actual = pack(generatedEquation)
start = ("original", False)
plans = [("original", False), ("original", True), ("half", False), ("half", True), ("reverse", False), ("reverse", True)]
modes = ("original", "half", "reverse")


def tune(m, c):
    return {"original": c, "half": replace(c, direction=c.direction / 2), "reverse": replace(c, direction=-c.direction)}[m]


def route(f, p):
    return lambda c, h, s: (f.shared if p[1] else f.original)(tune(p[0], c), h, s)


@dataclass(frozen=True)
class Point:
    tick: int
    state: Any


@dataclass(frozen=True)
class Contract:
    coupling: Any
    steps: Any
    reference: Any
    watched: Any = ()
    locked: Any = lambda x: False
    known: Any = None        # errors already worked out, so the same sum is not done twice


def evaluate(f, a, p, x):
    return Point(x.tick + 1, route(f, p)(a.coupling(x.tick), a.steps(x.tick), x.state))


def errorAt(f, a, m, x):
    key = (m, id(x))
    if a.known is not None and key in a.known:
        return a.known[key]
    y = f.original(tune(m, a.coupling(x.tick)), a.steps(x.tick), x.state)
    e = float((opticalPower(y.system) - a.coupling(x.tick).targetPower) ** 2)
    if a.known is not None:
        a.known[key] = e
    return e


def suggest(a, p):
    def propose(x, y):
        target = a.coupling(x.tick).targetPower
        seen = opticalPower(y.state.system)
        first, second = ("half", "reverse") if target < seen else ("reverse", "half")
        return [(first, True), (second, True), ("original", True)] if p[1] else [(p[0], True), (first, True)]
    return propose


def compilePlan(f, a):
    return lambda p: Executable(lambda x: evaluate(f, a, p, x), suggest(a, p))


def rankOf(v, m):
    return sum(v(j) < v(m) for j in modes)


def extra(p):
    return 0 if p[1] else 1


def planScore(f, a, p):
    """DREAMFusion.score"""
    return 2 * rankOf(lambda m: errorAt(f, a, m, a.reference), p[0]) + extra(p)


def Safe(f, a, p, points=()):
    """Checked on the locked points it is given."""
    same = lambda x, y: all(np.allclose(u, v, atol=1e-9) for u, v in zip(jax.tree.leaves(x), jax.tree.leaves(y)))
    return all(same(evaluate(f, a, p, x).state, evaluate(f, a, start, x).state) for x in points if a.locked(x))


def Keeps(f, a, p, q):
    return extra(q) <= extra(p) and all(errorAt(f, a, q[0], x) <= errorAt(f, a, p[0], x) for x in (a.reference, *a.watched))


def planMachine(f, a):
    """DREAMFusion.machine"""
    return Kernel(compilePlan(f, a), lambda p: planScore(f, a, p), lambda p: Safe(f, a, p, (a.reference, *a.watched)),
                  lambda p, q: Keeps(f, a, p, q), lambda n: plans)


def lambda16(f, a):
    return lambda z: advance(planMachine(f, a))(z)


def generated(a):
    return lambda16(actual, a)


# ====================================================================== namespace DREAMMachine
def dx(g):
    return (jnp.roll(g, -1, 0) - jnp.roll(g, 1, 0)) / 2


def d2(A):
    return jnp.roll(A, -1) - 2 * A + jnp.roll(A, 1)


def d3(A):
    return (jnp.roll(A, -2) - 2 * jnp.roll(A, -1) + 2 * jnp.roll(A, 1) - jnp.roll(A, 2)) / 2


grad = jax.grad


def pushIn(x, h):
    return jnp.concatenate([x[None], h[:-1]])


@struct("gs", "alpha", "beta", "src", "net", "rule", "q", "like", "H", "paths")
class Params:
    dt: Any
    cap: Any
    gs: Any
    alpha: Any
    beta: Any
    gam: Any
    aL: Any
    b2: Any
    b3: Any
    emit: Any
    W: Any
    vel: Any
    mix: Any
    c1: Any
    d1: Any
    c2: Any
    d2: Any
    src: Any
    eps: Any
    net: Any
    relax: Any
    kap: Any
    rule: Any
    g: Any
    width: Any
    paths: Any
    q: Any
    like: Any
    prior: Any
    H: Any
    ch: Any
    goal: Any
    start: Any
    lam: Any
    data: Any        # the piece of the app that rule, q and like read; in Lean it is inside them


@struct()
class State:
    t: Any
    V: Any
    gate: Any
    inp: Any
    A: Any
    past: Any
    crowd: Any
    phi: Any
    psi: Any
    theta: Any
    seen: Any
    rho: Any
    run: Any


@struct()
class Noise:
    fwd: Any
    bwd: Any


def arrive(s):
    return s.inp + normSq(s.A)


def nextV(p, s):                                                                              # 13
    return s.V + p.dt * ((1 / p.cap) * (arrive(s) - sum(c[0](s.gate) * (s.V - c[1]) for c in p.gs)))


def nextGate(p, s):                                                                           # 14
    return s.gate + p.dt * (p.alpha(s.V) * (1 - s.gate) - p.beta(s.V) * s.gate)


def nextA(p, s):                                                                              # 16
    return s.A + p.dt * (1j * p.gam * normSq(s.A) * s.A - p.aL / 2 * s.A - 1j * p.b2 / 2 * d2(s.A)
                         + p.b3 / 6 * d3(s.A) + p.emit * nextV(p, s))


def nextPast(s):
    return pushIn(arrive(s), s.past)


def sync(p, s):                                                                               # 15
    return jnp.sum(p.W[:, None] * normSq(nextA(p, s))[None] * nextPast(s), 0)


def rightward(p, s):
    return jnp.sum(jnp.where(0 <= p.vel, s.crowd, 0.0), 1)


def leftward(p, s):
    return jnp.sum(jnp.where(0 <= p.vel, 0.0, s.crowd), 1)


def fieldAt(s):
    return -dx(s.phi)


def flow1(p, s):                                                                              # 04
    return p.c1 * rightward(p, s) * fieldAt(s) + p.d1 * dx(rightward(p, s))


def flow2(p, s):
    return p.c2 * leftward(p, s) * fieldAt(s) - p.d2 * dx(leftward(p, s))


def bal1(p, s):                                                                               # 05
    return dx(flow1(p, s)) + p.src(rightward(p, s), leftward(p, s)) + sync(p, s)


def bal2(p, s):
    return -dx(flow2(p, s)) + p.src(rightward(p, s), leftward(p, s)) + sync(p, s)


def shareOf(p):
    """DREAMMachine.share"""
    right = 0 <= p.vel
    return jnp.where(right, jnp.sum(right), jnp.sum(~right)).astype(float)


def nextCrowd(p, s):                                                                          # 07
    K = s.crowd.shape[1]
    return s.crowd + p.dt * (p.mix * (jnp.sum(s.crowd, 1, keepdims=True) / K - s.crowd)
                             - p.vel * dx(s.crowd) + fieldAt(s)[:, None] * dx(s.crowd.T).T
                             + jnp.where(0 <= p.vel, bal1(p, s)[:, None], bal2(p, s)[:, None]) / shareOf(p))


def nextPhi(p, s):
    return s.phi + p.relax * (dx(p.eps * dx(s.phi)) + p.net(rightward(p, s), leftward(p, s)))


def modeOp(p, s, w):                                                                          # 06
    return -(1 / 2) * dx(dx(w) / p.kap) + nextPhi(p, s) * w


def level(p, s, l):
    w = s.psi[l]
    return over(jnp.sum(w * modeOp(p, s, w)), jnp.sum(w * w))


def miss(p, s, l, w):
    return modeOp(p, s, w) - level(p, s, l) * w


def nextPsi(p, s):
    return jnp.stack([s.psi[l] - p.dt * miss(p, s, l, miss(p, s, l, s.psi[l])) for l in range(s.psi.shape[0])])


def total(p, s):
    return jnp.sum(nextCrowd(p, s), 1)


def phase(s):
    return s.t - jnp.floor(s.t)


def noisy(p, w, s):                                                                           # 08
    return total(p, s) + p.rule(p.data, s.theta, total(p, s), phase(s)) * p.dt + p.g * w.fwd


def logDensity(p, s, x):
    far = -jnp.sum((x - s.seen) ** 2, 1) / (2 * p.width)
    return jax.scipy.special.logsumexp(far) - jnp.log(far.shape[0])


def cleaned(p, w, s):                                                                         # 09
    n = noisy(p, w, s)
    return n - (p.rule(p.data, s.theta, n, phase(s)) - p.g ** 2 * grad(lambda x: logDensity(p, s, x))(n)) * p.dt + p.g * w.bwd


def moved(p, w, s):                                                                           # 10
    return cleaned(p, w, s) + p.dt * p.rule(p.data, s.theta, cleaned(p, w, s), phase(s))


def likely(p, w, s):
    x = cleaned(p, w, s)
    return logDensity(p, s, x) - p.dt * jnp.trace(jax.jacfwd(lambda y: p.rule(p.data, s.theta, y, phase(s)))(x))


def bend(p, w, s, th):                                                                        # 11
    a, b, n = noisy(p, w, s), total(p, s), p.paths + 1
    return sum(jnp.sum((p.rule(p.data, th, (1 - k / n) * a + k / n * b, k / n) - (b - a)) ** 2) for k in range(n)) / n


def grade(p, w, s, th):                                                                       # 12
    x = moved(p, w, s)
    q = p.q(p.data, th, x)
    return jnp.sum(q * p.like(p.data, th, x)) - jnp.sum(q * Log(over(q, p.prior)))


def lesson(p, w, s, th):
    return grade(p, w, s, th) - bend(p, w, s, th)


def drive(p, w, s):
    return p.H(jnp.sum(sync(p, s)), sum(level(p, s, l) for l in range(s.psi.shape[0])), lesson(p, w, s, s.theta) + likely(p, w, s))


def nextRho(p, w, s):                                                                         # 01
    H = drive(p, w, s)

    def one(c):
        L, D = c[1], c[1].conj().T
        return c[0] * (L @ s.rho @ D - 0.5 * (D @ L @ s.rho + s.rho @ (D @ L)))
    return s.rho + p.dt * (-1j * (H @ s.rho - s.rho @ H) + sum(one(c) for c in p.ch))


def tickOp(p, w, s):                                                                          # 03
    return jnp.eye(s.rho.shape[0]) + p.dt * (-1j * drive(p, w, s))


def nextRun(p, w, s):
    return tickOp(p, w, s) @ s.run


def score(p, w, s):                                                                           # 02
    return normSq(jnp.sum(jnp.conj(p.goal) * (nextRun(p, w, s) @ p.start))) - p.lam * jnp.sum(s.inp ** 2)


def result(p, w, s, v):
    return score(p, w, replace(s, inp=v)) + grade(p, w, replace(s, inp=v), s.theta)


def machine(p, steer, learn, w, s):
    return State(t=s.t + p.dt, V=nextV(p, s), gate=nextGate(p, s),
                 inp=s.inp + steer * grad(lambda v: result(p, w, s, v))(s.inp),
                 A=nextA(p, s), past=nextPast(s), crowd=nextCrowd(p, s), phi=nextPhi(p, s), psi=nextPsi(p, s),
                 theta=s.theta + (learn * grad(lambda th: lesson(p, w, s, th))(s.theta)).astype(s.theta.dtype),
                 seen=pushIn(moved(p, w, s), s.seen), rho=nextRho(p, w, s), run=nextRun(p, w, s))


# ======================================================================== namespace DREAMJoint
@dataclass(frozen=True)
class Scores:
    result: Any
    lesson: Any
    slope: Any = None
    toward: Any = None       # the direction the lesson improves in, kept for the marks it leaves
    ready: Any = None        # works out many trials side by side before they are compared


def gain(F, x):
    zero = (0.0, 0.0)
    return min(F.result(x) - F.result(zero), F.lesson(x) - F.lesson(zero))


@dataclass(frozen=True)
class Slopes:
    a: float
    b: float
    c: float
    d: float

    @property
    def u(self):
        return max(0.0, -self.b)

    @property
    def v(self):
        return max(0.0, -self.c)

    @property
    def margin(self):
        return self.a * self.d - self.u * self.v

    @property
    def balance(self):
        return self.d + self.u, self.a + self.v


def slopes(F):
    return F.slope()


def clip(x):
    return max(0.0, x[0]), max(0.0, x[1])


def _unpair(n):
    s = math.isqrt(n)
    return (n - s * s, s) if n - s * s < s else (s, n - s * s - s)


def _rational(n):
    """Lean's own numbering of the fractions: a pair (numerator, denominator) in lowest terms."""
    a, d = _unpair(n)
    num = a // 2 if a % 2 == 0 else -(a // 2) - 1
    return num / d if d > 0 and math.gcd(abs(num), d) == 1 else None


def rationalPair(k):
    a, b = (_rational(n) for n in _unpair(k))
    return (0.0, 0.0) if a is None or b is None else (a, b)


@functools.lru_cache(None)
def grid(k):
    return clip(rationalPair(k))


def scaleAt(B, k):
    return B / (k + 1)


def guided(F, B, k):
    m = slopes(F).balance
    return clip((scaleAt(B, k) * m[0], scaleAt(B, k) * m[1]))


def pick(F, old, trial):
    return trial if gain(F, old) < gain(F, trial) else old


def winner(F, B, budget):
    x = (0.0, 0.0)
    if F.ready:
        F.ready([x] + [guided(F, B, k) for k in range(budget)] + [grid(k) for k in range(budget)])
    for k in range(budget):
        x = pick(F, pick(F, x, guided(F, B, k)), grid(k))
    return x


# ======================================================================= namespace DREAMBridge
def readResult(p, w, s):
    return result(p, w, s, s.inp)


def readLesson(p, w, s):
    return lesson(p, w, s, s.theta)


def trial(p, w, s, x):
    return machine(p, x[0], x[1], w, s)


def referenceTick(p, w, s):
    return trial(p, w, s, (0.0, 0.0))


def damp(r):
    return r / (1 + r ** 2)


def message(p, w, s):
    return damp(jnp.minimum(readResult(p, w, s), readLesson(p, w, s)))


# controls_only: a trial differs from the reference tick only in inp and theta, and both move in
# a straight line with the rates. So the tick is worked out once and every trial is a sum.
@jax.jit
def _tick(p, w, s):
    v, th = grad(lambda v: result(p, w, s, v))(s.inp), grad(lambda th: lesson(p, w, s, th))(s.theta)
    return replace(machine(p, 0.0, 0.0, w, s), inp=s.inp, theta=s.theta), v, th


def _move(y, v, th, x):
    return replace(y, inp=y.inp + x[0] * v, theta=y.theta + (x[1] * th).astype(y.theta.dtype))


@jax.jit
def _read(p, w, y, v, th, x):
    z = _move(y, v, th, x)
    return jnp.stack([readResult(p, w, z), readLesson(p, w, z)])


_slopes = jax.jit(jax.jacfwd(_read, 5))
_reads = jax.jit(lambda p, w, y, v, th, xs: jax.lax.map(lambda x: _read(p, w, y, v, th, x), xs))
_side_by_side = ThreadPoolExecutor(max(2, os.cpu_count() or 2))
_message = jax.jit(message)


def profile(p, w, s, tick=None):
    """How the two grades of the next state depend on the two rates."""
    y, v, th = tick or _tick(p, w, s)
    seen = {}

    def read(x):
        if x not in seen:
            seen[x] = tuple(float(r) for r in _read(p, w, y, v, th, jnp.array(x)))
        return seen[x]

    def ready(xs):
        xs = [x for x in dict.fromkeys(xs) if x not in seen]
        size = max(8, math.ceil(len(xs) / _side_by_side._max_workers / 8) * 8)
        parts = [xs[i:i + size] for i in range(0, len(xs), size)]
        for part, got in zip(parts, _side_by_side.map(lambda c: np.asarray(_reads(p, w, y, v, th, jnp.array(c + [c[-1]] * (size - len(c))))), parts)):
            seen.update({x: (float(g[0]), float(g[1])) for x, g in zip(part, got)})

    def slope():
        if "J" not in seen:
            seen["J"] = Slopes(*(float(r) for r in _slopes(p, w, y, v, th, jnp.zeros(2)).ravel()))
        return seen["J"]
    return Scores(lambda x: read(x)[0], lambda x: read(x)[1], slope, th, ready)


def feed(a, p, w, s, z):
    x = z[1]
    if a.locked(x):
        return z
    return z[0], Point(x.tick, replace(x.state, bias=x.state.bias + _message(p, w, s)))


def opticalScale(a, x0, x1):
    return float(1 / (1 + (opticalPower(x1[1].state.system) - a.coupling(x0[1].tick).targetPower) ** 2))


def couple(send, revise, weight, advance):
    def go(budget, z):
        x = send(z[1], z[0])
        y = revise(x)
        run, scores = advance(z[1])
        rates = winner(scores, weight(x, y), budget)
        return (y, run(rates)), rates, scores
    return go


def DREAM16Joint(a, p, w):
    """One step of everything. Also gives the rates it chose and the grades, for the log."""
    def ahead(s):
        t = _tick(p, w, s)
        return (lambda x: _move(*t, x)), profile(p, w, s, t)
    return couple(lambda s, x: feed(a, p, w, s, x), generated(a), lambda x, y: opticalScale(a, x, y), ahead)
