// Tablas exactas (gana, empata, pierde) de finales con hasta 5 piezas, por análisis hacia atrás.
//   g++ -O3 -march=native -pthread -o tablas tablas.cpp && ./tablas <carpeta> KPK KQKP ...   genera
//   ./tablas <carpeta> consulta KRPKR < fens > resultados                                    responde: valor y cada jugada
// El peón blanco solo corona dama en las tablas de 5 piezas: una victoria siempre es cierta, y las tablas se confirman con Stockfish.
#include <algorithm>
#include <atomic>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <iostream>
#include <map>
#include <sstream>
#include <string>
#include <thread>
#include <vector>
using namespace std;
typedef uint8_t u8; typedef uint64_t u64;
enum { K, Q, R, B, N, P };
enum { UNKNOWN = 0, WIN = 1, LOSS = 2, BAD = 3, DRAW = 0 };
struct Pc { int c, t; };
struct Pos { int n; Pc p[5]; int s[5]; int stm; };  // p[0] = rey blanco, p[1] = rey negro
static const int KD[8][2] = {{1,0},{1,1},{0,1},{-1,1},{-1,0},{-1,-1},{0,-1},{1,-1}};
static const int ND[8][2] = {{1,2},{2,1},{2,-1},{1,-2},{-1,-2},{-2,-1},{-2,1},{-1,2}};
static int stepK[64][9], stepN[64][9], ray_[64][8][8];
static void init() {
  for (int s = 0; s < 64; s++) for (int d = 0; d < 8; d++) {
    int f = s & 7, r = s >> 3, i = 0;
    for (int k = 1; k < 8; k++) { int x = f + KD[d][0] * k, y = r + KD[d][1] * k; if (x < 0 || y < 0 || x > 7 || y > 7) break; ray_[s][d][i++] = y * 8 + x; }
    ray_[s][d][min(i, 7)] = -1;
  }
  for (int s = 0; s < 64; s++) {
    int a = 0, b = 0;
    for (int d = 0; d < 8; d++) {
      int x = (s & 7) + KD[d][0], y = (s >> 3) + KD[d][1]; if (x >= 0 && y >= 0 && x < 8 && y < 8) stepK[s][a++] = y * 8 + x;
      x = (s & 7) + ND[d][0], y = (s >> 3) + ND[d][1]; if (x >= 0 && y >= 0 && x < 8 && y < 8) stepN[s][b++] = y * 8 + x;
    }
    stepK[s][a] = stepN[s][b] = -1;
  }
}
static inline bool diag(int d) { return d & 1; }
static inline bool slides(int t, int d) { return t == Q || (t == R && !diag(d)) || (t == B && diag(d)); }
static inline u64 occ(const Pos& p) { u64 o = 0; for (int i = 0; i < p.n; i++) o |= 1ull << p.s[i]; return o; }
static bool attacked(const Pos& p, int sq, int by, u64 o, int skip = -1) {
  for (int i = 0; i < p.n; i++) {
    if (p.p[i].c != by || i == skip) continue;
    int s = p.s[i], t = p.p[i].t, dx = (sq & 7) - (s & 7), dy = (sq >> 3) - (s >> 3), ax = abs(dx), ay = abs(dy);
    if (s == sq) continue;
    if (t == K) { if (max(ax, ay) == 1) return true; continue; }
    if (t == N) { if (ax * ay == 2) return true; continue; }
    if (t == P) { if (ax == 1 && dy == (by ? -1 : 1)) return true; continue; }
    bool line = dx == 0 || dy == 0, dg = ax == ay;
    if (!((t == Q && (line || dg)) || (t == R && line) || (t == B && dg))) continue;
    int st = (dx > 0) - (dx < 0) + 8 * ((dy > 0) - (dy < 0)), x = s + st;
    while (x != sq && !(o >> x & 1)) x += st;
    if (x == sq) return true;
  }
  return false;
}
struct Table;
static map<string, Table*> tables;
static string dir;
static const char NAME[] = "KQRBNP";
static string keyOf(const vector<int>& w, const vector<int>& b) { string s = "K"; for (int t : w) s += NAME[t]; s += "K"; for (int t : b) s += NAME[t]; return s; }
static const int TRI[10] = {0, 1, 2, 3, 9, 10, 11, 18, 19, 27};
static int triOf[64];
struct Table {
  string name; vector<Pc> pcs; int n; bool pawns; int lead; u64 size, unit; vector<atomic<u8>> v;
  // El primer dígito es la pieza reducida por simetría: rey blanco sin peones, o el primer peón en las columnas a-d.
  Table(const string& nm) : name(nm) {
    int c = -1; vector<Pc> o; for (char ch : nm) { if (ch == 'K') { c++; continue; } o.push_back({c, (int)(strchr(NAME, ch) - NAME)}); }
    pcs = {{0, K}, {1, K}}; for (auto x : o) pcs.push_back(x); n = pcs.size();
    lead = 0; pawns = false; for (int i = 0; i < n; i++) if (pcs[i].t == P && !pawns) { pawns = true; lead = i; }
    unit = 2; for (int i = 1; i < n; i++) unit *= 64;
    size = unit * (pawns ? 24 : 10); v = vector<atomic<u8>>(size);
  }
  u64 index(const Pos& p) const {
    int x = 0, l = p.s[lead]; bool dg = false;
    if ((l & 7) > 3) x ^= 7;
    if (!pawns && (l >> 3) > 3) x ^= 56;
    l ^= x;
    u64 i;
    if (pawns) i = (6 - (l >> 3)) * 4 + (l & 7);
    else { if ((l >> 3) > (l & 7)) { dg = true; l = (l & 7) * 8 + (l >> 3); } i = triOf[l]; }
    for (int k = 0; k < n; k++) if (k != lead) { int q = p.s[k] ^ x; if (dg) q = (q & 7) * 8 + (q >> 3); i = i * 64 + q; }
    return i * 2 + p.stm;
  }
  void decode(u64 i, Pos& p) const {
    p.n = n; p.stm = i & 1; i >>= 1;
    for (int k = n - 1; k >= 0; k--) if (k != lead) { p.s[k] = i & 63; i >>= 6; }
    p.s[lead] = pawns ? (6 - (int)(i >> 2)) * 8 + (i & 3) : TRI[i];
    for (int k = 0; k < n; k++) p.p[k] = pcs[k];
  }
};
static bool valid(const Pos& p) {
  u64 o = 0; for (int i = 0; i < p.n; i++) { if (o >> p.s[i] & 1) return false; o |= 1ull << p.s[i]; if (p.p[i].t == P && (p.s[i] < 8 || p.s[i] > 55)) return false; }
  return !attacked(p, p.s[p.stm ^ 1], p.stm, o);
}
static int probe(const Pos& in);
// Recorre las jugadas legales. f(posición nueva, índice de pieza, destino, coronación, cambió de tabla) devuelve false para parar.
template <class F> static int each(const Pos& p, F f) {
  u64 o = occ(p); int me = p.stm, count = 0;
  auto tryMove = [&](int i, int to, int promo) -> bool {
    Pos q = p; q.s[i] = to; int cap = -1;
    for (int k = 0; k < p.n; k++) if (k != i && p.s[k] == to) cap = k;
    if (promo >= 0) q.p[i].t = promo;
    int kk = q.s[me];
    if (cap >= 0) { q.n--; for (int k = cap; k < q.n; k++) { q.p[k] = q.p[k + 1]; q.s[k] = q.s[k + 1]; } }
    if (attacked(q, kk, me ^ 1, occ(q))) return true;
    q.stm = me ^ 1; count++;
    return f(q, i, to, promo, cap >= 0 || promo >= 0);
  };
  u64 own = 0; for (int i = 0; i < p.n; i++) if (p.p[i].c == me) own |= 1ull << p.s[i];
  u64 foe = o & ~own;
  for (int i = 0; i < p.n; i++) {
    if (p.p[i].c != me) continue;
    int s = p.s[i], t = p.p[i].t;
    if (t == K || t == N) { for (const int* x = t == K ? stepK[s] : stepN[s]; *x >= 0; x++) if (!(own >> *x & 1) && !tryMove(i, *x, -1)) return count; }
    else if (t == P) {
      int up = me ? -8 : 8, last = me ? 0 : 7, to = s + up;
      vector<int> ts; if (!(o >> to & 1)) { ts.push_back(to); if ((s >> 3) == (me ? 6 : 1) && !(o >> (to + up) & 1)) ts.push_back(to + up); }
      for (int d : {-1, 1}) { int f2 = (s & 7) + d; if (f2 < 0 || f2 > 7) continue; if (foe >> (to + d) & 1) ts.push_back(to + d); }
      for (int x : ts) { if ((x >> 3) == last) { for (int pr : {(int)Q, (int)R, (int)B, (int)N}) if (!tryMove(i, x, pr)) return count; } else if (!tryMove(i, x, -1)) return count; }
    } else for (int d = 0; d < 8; d++) if (slides(t, d)) for (int k = 0; k < 7; k++) { int x = ray_[s][d][k]; if (x < 0) break; if (own >> x & 1) break; if (!tryMove(i, x, -1)) return count; if (foe >> x & 1) break; }
  }
  return count;
}
static int resultOf(const Pos& p, const Table* self) {
  bool allLost = true, win = false;
  int n = each(p, [&](const Pos& q, int i, int to, int promo, bool other) {
    if (other && promo > Q && p.n == 5) return true;  // solo dama en 5 piezas
    int v = other ? probe(q) : (int)self->v[self->index(q)].load(memory_order_relaxed);
    // Captura al paso: si existe, el rival también la tiene disponible.
    if (!other && p.p[i].t == P && abs(to - p.s[i]) == 16) for (int k = 0; k < q.n; k++) if (q.p[k].t == P && q.p[k].c == q.stm && (q.s[k] >> 3) == (to >> 3) && abs(q.s[k] - to) == 1) {
      Pos e = q; e.s[k] = (to + p.s[i]) / 2; int cap = i; e.n--; for (int m = cap; m < e.n; m++) { e.p[m] = e.p[m + 1]; e.s[m] = e.s[m + 1]; }
      if (attacked(e, e.s[q.stm], q.stm ^ 1, occ(e))) continue;
      e.stm = q.stm ^ 1; int w = probe(e); if (w == LOSS) v = WIN; else if (w == DRAW && v == LOSS) v = DRAW;
    }
    if (v == LOSS) { win = true; return false; }
    if (v != WIN) allLost = false;
    return true;
  });
  if (win) return WIN;
  if (n == 0) return attacked(p, p.s[p.stm], p.stm ^ 1, occ(p)) ? LOSS : DRAW;
  return allLost ? LOSS : UNKNOWN;
}
static int probe(const Pos& in) {
  vector<int> w, b; for (int i = 2; i < in.n; i++) (in.p[i].c ? b : w).push_back(in.p[i].t);
  auto minor = [](const vector<int>& a, const vector<int>& z) { return z.empty() && (a.empty() || (a.size() == 1 && (a[0] == B || a[0] == N))); };
  if (minor(w, b) || minor(b, w)) return DRAW;
  sort(w.begin(), w.end()); sort(b.begin(), b.end());
  bool flip = false; auto it = tables.find(keyOf(w, b));
  if (it == tables.end()) { flip = true; it = tables.find(keyOf(b, w)); }
  if (it == tables.end()) { fprintf(stderr, "Falta la tabla %s\n", keyOf(w, b).c_str()); exit(1); }
  const Table& t = *it->second; Pos p; p.n = in.n; p.stm = flip ? in.stm ^ 1 : in.stm; bool used[5] = {};
  for (int k = 0; k < t.n; k++) { p.p[k] = t.pcs[k]; for (int i = 0; i < in.n; i++) { int c = flip ? in.p[i].c ^ 1 : in.p[i].c; if (!used[i] && c == t.pcs[k].c && in.p[i].t == t.pcs[k].t) { used[i] = true; p.s[k] = flip ? in.s[i] ^ 56 : in.s[i]; break; } } }
  int v = t.v[t.index(p)].load(memory_order_relaxed);
  return v == BAD ? DRAW : v;
}
static void solve(Table& t, int threads) {
  vector<atomic<u8>> dirty(t.size);
  // Marca las posiciones desde las que se podía llegar: les toca revisarse otra vez.
  auto mark = [&](const Pos& p) {
    u64 o = occ(p); Pos q = p; q.stm ^= 1; int who = q.stm;
    auto put = [&]() { dirty[t.index(q)].store(1, memory_order_relaxed); };
    for (int i = 0; i < p.n; i++) {
      if (p.p[i].c != who) continue;
      int s = p.s[i], ty = p.p[i].t;
      if (ty == K || ty == N) { for (const int* x = ty == K ? stepK[s] : stepN[s]; *x >= 0; x++) if (!(o >> *x & 1)) { q.s[i] = *x; put(); } }
      else if (ty == P) { int dn = who ? 8 : -8, x = s + dn; if (x >= 8 && x < 56 && !(o >> x & 1)) { q.s[i] = x; put(); if ((s >> 3) == (who ? 4 : 3) && !(o >> (x + dn) & 1)) { q.s[i] = x + dn; put(); } } }
      else for (int d = 0; d < 8; d++) if (slides(ty, d)) for (int k = 0; k < 7; k++) { int x = ray_[s][d][k]; if (x < 0 || (o >> x & 1)) break; q.s[i] = x; put(); }
      q.s[i] = s;
    }
  };
  for (int pass = 0;; pass++) {
    atomic<u64> next(0), changed(0); vector<thread> ts; const u64 step = 1 << 14;
    for (int k = 0; k < threads; k++) ts.emplace_back([&]() {
      Pos p; u64 c = 0;
      for (u64 a; (a = next.fetch_add(step)) < t.size;) for (u64 i = a; i < min(a + step, t.size); i++) {
        if (pass && !dirty[i].load(memory_order_relaxed)) continue;
        dirty[i].store(0, memory_order_relaxed);
        if (t.v[i].load(memory_order_relaxed) != UNKNOWN) continue;
        t.decode(i, p);
        if (!pass && !valid(p)) { t.v[i].store(BAD, memory_order_relaxed); continue; }
        int r = resultOf(p, &t);
        if (r != UNKNOWN) { t.v[i].store(r, memory_order_relaxed); c++; mark(p); }
      }
      changed += c;
    });
    for (auto& x : ts) x.join();
    if (!pass) { for (u64 i = 0; i < t.size; i++) if (t.v[i] == UNKNOWN) dirty[i] = 1; }
    if (pass > 1 && !changed) break;
  }
  u64 n[4] = {}; for (auto& x : t.v) n[x]++;
  printf("%s gana %llu pierde %llu empata %llu\n", t.name.c_str(), (unsigned long long)n[1], (unsigned long long)n[2], (unsigned long long)n[0]); fflush(stdout);
}
static bool loadTable(const string& nm) {
  FILE* f = fopen((dir + "/" + nm + ".tab").c_str(), "rb"); if (!f) return false;
  Table* t = new Table(nm); size_t r = fread((void*)t->v.data(), 1, t->size, f); fclose(f); if (r != t->size) { delete t; return false; } tables[nm] = t; return true;
}
static string sqn(int s) { return string(1, 'a' + (s & 7)) + char('1' + (s >> 3)); }
static Pos fromFen(const string& fen) {
  Pos p; p.n = 2; int r = 7, f = 0; stringstream ss(fen); string b, side; ss >> b >> side; p.stm = side == "b";
  for (char ch : b) { if (ch == '/') { r--; f = 0; } else if (isdigit(ch)) f += ch - '0'; else { int c = islower(ch) ? 1 : 0, t = strchr(NAME, toupper(ch)) - NAME, i = t == K ? c : p.n++; p.p[i] = {c, t}; p.s[i] = r * 8 + f++; } }
  return p;
}
int main(int argc, char** argv) {
  init(); for (int i = 0; i < 10; i++) triOf[TRI[i]] = i;
  dir = argv[1]; bool ask = string(argv[2]) == "consulta";
  int threads = getenv("HILOS") ? atoi(getenv("HILOS")) : 4;
  for (int i = ask ? 3 : 2; i < argc; i++) {
    if (loadTable(argv[i])) continue;
    if (ask) { fprintf(stderr, "Falta %s\n", argv[i]); return 1; }
    Table* t = new Table(argv[i]); tables[argv[i]] = t; solve(*t, threads);
    FILE* f = fopen((dir + "/" + argv[i] + ".tab").c_str(), "wb"); fwrite((void*)t->v.data(), 1, t->size, f); fclose(f);
  }
  if (!ask) return 0;
  for (string line; getline(cin, line);) {
    Pos p = fromFen(line); cout << (valid(p) ? probe(p) : BAD);
    each(p, [&](const Pos& q, int i, int to, int promo, bool) { if (!(promo > Q && p.n == 5)) cout << ' ' << sqn(p.s[i]) << sqn(to) << (promo >= 0 ? string(1, tolower(NAME[promo])) : "") << ':' << probe(q); return true; });
    cout << '\n';
  }
}
