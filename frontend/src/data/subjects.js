// ============================================================
//  LERN-INHALTE – hier könnt ihr jederzeit neue Fächer,
//  Themen und Fragen hinzufügen!
//
//  Struktur:
//  SUBJECTS → Fach (z.B. Mathematik)
//    └─ topics → Thema (z.B. Logarithmen)
//         ├─ flashcards → Karteikarten (front / back)
//         └─ quiz       → Multiple-Choice (question / options / correctIndex)
// ============================================================

export const SUBJECTS = [
  // ──────────────────────────────────────────────
  //  MATHEMATIK
  // ──────────────────────────────────────────────
  {
    id: 'mathe',
    name: 'Mathematik',
    emoji: '📐',
    color: '#fbbf24',
    gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
    topics: [
      {
        id: 'logarithmen',
        name: 'Logarithmen',
        emoji: '📊',
        description: 'log, ln und Rechenregeln',
        flashcards: [
          { front: 'Was bedeutet log₁₀(x)?', back: 'Der Exponent, auf den man 10 erheben muss, um x zu erhalten.\nz.B. log₁₀(100) = 2, weil 10² = 100' },
          { front: 'Was ist ln(x)?', back: 'Der natürliche Logarithmus – Basis ist die Euler-Zahl e ≈ 2,718\nln(e) = 1,  ln(1) = 0' },
          { front: 'Logarithmus-Produktregel', back: 'log(a · b) = log(a) + log(b)\nBeispiel: log(4 · 25) = log(4) + log(25) = log(100) = 2' },
          { front: 'Logarithmus-Quotientenregel', back: 'log(a / b) = log(a) − log(b)\nBeispiel: log(1000 / 10) = log(1000) − log(10) = 3 − 1 = 2' },
          { front: 'Logarithmus-Potenzregel', back: 'log(aⁿ) = n · log(a)\nBeispiel: log(10³) = 3 · log(10) = 3 · 1 = 3' },
          { front: 'Was ergibt log(1)?', back: 'log(1) = 0 (für jede Basis)\nweil jede Zahl hoch 0 = 1 ergibt' },
          { front: 'Basiswechselformel', back: 'logₐ(x) = log(x) / log(a)\nBeispiel: log₂(8) = log(8) / log(2) = 3' },
          { front: 'Was ist log₂(8)?', back: '3 – weil 2³ = 8' },
          { front: 'Wozu braucht man Logarithmen in der Technik?', back: 'Dezibel (dB) in der Elektrotechnik:\ndB = 10 · log(P₂/P₁)\nAuch: RC-Schaltkreise, Frequenzgang' },
          { front: 'Was ergibt ln(e²)?', back: '2 – weil ln und e sich aufheben:\nln(eˣ) = x' },
        ],
        quiz: [
          { question: 'Was ergibt log₁₀(1000)?', options: ['1', '2', '3', '4'], correctIndex: 2 },
          { question: 'Was ergibt log₁₀(1)?', options: ['0', '1', '10', '−1'], correctIndex: 0 },
          { question: 'Welche Regel gilt für log(a · b)?', options: ['log(a) · log(b)', 'log(a) + log(b)', 'log(a) − log(b)', 'log(a) / log(b)'], correctIndex: 1 },
          { question: 'Was ergibt log₂(16)?', options: ['2', '3', '4', '8'], correctIndex: 2 },
          { question: 'Was ergibt ln(1)?', options: ['1', 'e', '0', '−1'], correctIndex: 2 },
          { question: 'Welche Basis hat der natürliche Logarithmus ln?', options: ['2', '10', 'π', 'e ≈ 2,718'], correctIndex: 3 },
          { question: 'Was ergibt log₁₀(10⁵)?', options: ['5', '50', '100 000', '0,5'], correctIndex: 0 },
          { question: 'Wie lautet die Potenzregel des Logarithmus?', options: ['log(a+n)', 'log(a·n)', 'n · log(a)', 'log(a)/n'], correctIndex: 2 },
          { question: 'Was ergibt log₂(1)?', options: ['0', '1', '2', '−1'], correctIndex: 0 },
          { question: 'Dezibel in der Technik: dB = ?', options: ['log(P₂/P₁)', '10 · log(P₂/P₁)', '20 · ln(P)', 'P₂ − P₁'], correctIndex: 1 },
        ],
      },
      {
        id: 'pythagoras',
        name: 'Pythagoras',
        emoji: '📏',
        description: 'Satz des Pythagoras & Anwendungen',
        flashcards: [
          { front: 'Satz des Pythagoras', back: 'a² + b² = c²\nNur im rechtwinkligen Dreieck!\nc ist die Hypotenuse (längste Seite, gegenüber dem rechten Winkel)' },
          { front: 'Wie berechnet man die Hypotenuse c?', back: 'c = √(a² + b²)\nBeispiel: a=3, b=4 → c = √(9+16) = √25 = 5' },
          { front: 'Wie berechnet man eine Kathete a?', back: 'a = √(c² − b²)\nBeispiel: c=5, b=4 → a = √(25−16) = √9 = 3' },
          { front: 'Was ist ein pythagoreisches Tripel?', back: 'Drei ganze Zahlen die a²+b²=c² erfüllen:\n3-4-5 | 5-12-13 | 8-15-17 | 6-8-10' },
          { front: 'Wie lautet der Höhensatz?', back: 'h² = p · q\nh = Höhe auf die Hypotenuse\np, q = Abschnitte der Hypotenuse' },
          { front: 'Wie lautet der Kathetensatz (a)?', back: 'a² = c · p\nc = Hypotenuse, p = Hypotenuse-Abschnitt neben a' },
          { front: 'Anwendung: Diagonale eines Rechtecks', back: 'd = √(l² + b²)\nl = Länge, b = Breite des Rechtecks' },
          { front: 'Wann ist ein Dreieck rechtwinklig?', back: 'Wenn a² + b² = c² gilt.\nTest: Sind 5, 12, 13 ein pythagoreisches Tripel?\n5²+12² = 25+144 = 169 = 13² ✓' },
        ],
        quiz: [
          { question: 'a=3, b=4 – wie lang ist c?', options: ['5', '6', '7', '√7'], correctIndex: 0 },
          { question: 'Wie lautet der Satz des Pythagoras?', options: ['a+b=c', 'a²+b²=c²', 'a·b=c', '(a+b)²=c'], correctIndex: 1 },
          { question: 'Was ist die Hypotenuse?', back: '', options: ['Die kürzeste Seite', 'Die Seite am rechten Winkel', 'Die längste Seite gegenüber dem rechten Winkel', 'Beide kurzen Seiten zusammen'], correctIndex: 2 },
          { question: 'c=13, b=12 – wie lang ist a?', options: ['1', '5', '7', '169'], correctIndex: 1 },
          { question: 'Welche Zahlen bilden KEIN pythagoreisches Tripel?', options: ['3-4-5', '5-12-13', '6-8-10', '2-3-4'], correctIndex: 3 },
          { question: 'Wie berechnet man die Diagonale d eines Rechtecks (l=6, b=8)?', options: ['d=14', 'd=10', 'd=48', 'd=√28'], correctIndex: 1 },
          { question: 'a=5, b=5 – wie lang ist c (gerundet)?', options: ['7,07', '10', '5', '25'], correctIndex: 0 },
          { question: 'Wie lautet der Höhensatz?', options: ['h = p + q', 'h² = p · q', 'h = c / 2', 'h² = a · b'], correctIndex: 1 },
        ],
      },
      {
        id: 'prozent',
        name: 'Prozentrechnung',
        emoji: '💯',
        description: 'Prozent, Promille, Zinsrechnung',
        flashcards: [
          { front: 'Grundformel Prozentrechnung', back: 'Prozentwert W = (G · p) / 100\nG = Grundwert, p = Prozentsatz\nBeispiel: 20% von 150 = (150 · 20) / 100 = 30' },
          { front: 'Wie berechnet man den Grundwert G?', back: 'G = (W · 100) / p\nBeispiel: 30 sind 20% → G = (30 · 100) / 20 = 150' },
          { front: 'Wie berechnet man den Prozentsatz p?', back: 'p = (W · 100) / G\nBeispiel: 30 von 150 → p = (30 · 100) / 150 = 20%' },
          { front: 'Was ist Promille (‰)?', back: '1 Promille = 1/10 Prozent = 0,001\nBeispiel: 5‰ = 0,5%\nVerwendung: Blutalkohol, Steigungen' },
          { front: 'Prozentualer Zuwachs/Rabatt', back: 'Zuwachs: W_neu = G · (1 + p/100)\nRabatt: W_neu = G · (1 − p/100)\nBeispiel: 200 Fr. − 15% = 200 · 0,85 = 170 Fr.' },
          { front: 'Einfache Zinsrechnung', back: 'Zinsen Z = (K · p · t) / 100\nK = Kapital, p = Zinssatz, t = Zeit (Jahre)\nBeispiel: 1000 Fr. · 3% · 2 Jahre = 60 Fr.' },
        ],
        quiz: [
          { question: 'Was sind 25% von 200?', options: ['25', '40', '50', '75'], correctIndex: 2 },
          { question: '60 sind 30% – was ist der Grundwert?', options: ['18', '180', '200', '2'], correctIndex: 2 },
          { question: 'Was ist 1 Promille in Prozent?', options: ['1%', '10%', '0,1%', '0,01%'], correctIndex: 2 },
          { question: 'Preis 400 Fr., 20% Rabatt – neuer Preis?', options: ['380 Fr.', '320 Fr.', '80 Fr.', '480 Fr.'], correctIndex: 1 },
          { question: 'Zinsen: 500 Fr., 4%, 3 Jahre – Zinsbetrag?', options: ['20 Fr.', '40 Fr.', '60 Fr.', '600 Fr.'], correctIndex: 2 },
          { question: '15 von 60 sind wieviel Prozent?', options: ['4%', '15%', '25%', '40%'], correctIndex: 2 },
        ],
      },
    ],
  },

  // ──────────────────────────────────────────────
  //  INFORMATIK
  // ──────────────────────────────────────────────
  {
    id: 'informatik',
    name: 'Informatik',
    emoji: '💻',
    color: '#60a5fa',
    gradient: 'linear-gradient(135deg, #3b82f6, #818cf8)',
    topics: [
      {
        id: 'zahlensysteme',
        name: 'Zahlensysteme',
        emoji: '🔢',
        description: 'Binär, Hexadezimal, Dezimal',
        flashcards: [
          { front: 'Was ist das Binärsystem?', back: 'Zahlensystem mit Basis 2 (nur 0 und 1)\nJede Stelle = 1 Bit\n8 Bit = 1 Byte\nWichtig für alle digitalen Systeme' },
          { front: 'Wie konvertiert man Dezimal → Binär?', back: 'Wiederholtes Teilen durch 2, Reste notieren:\n13 ÷ 2 = 6 R 1\n 6 ÷ 2 = 3 R 0\n 3 ÷ 2 = 1 R 1\n 1 ÷ 2 = 0 R 1\nVon unten lesen: 1101' },
          { front: 'Wie konvertiert man Binär → Dezimal?', back: 'Stellenwerte (Potenzen von 2) addieren:\n1101 = 1·8 + 1·4 + 0·2 + 1·1 = 13' },
          { front: 'Was ist das Hexadezimalsystem?', back: 'Basis 16: 0–9 und A–F\nA=10, B=11, C=12, D=13, E=14, F=15\n1 Hex-Stelle = 4 Bit\nBeispiel: FF = 255 (in Dezimal)' },
          { front: 'Wie rechnet man Binär → Hex?', back: '4 Bits = 1 Hex-Ziffer\n1010 1111 → A F → 0xAF\nEinfach in 4er-Gruppen aufteilen!' },
          { front: 'Was bedeutet 0xFF in Dezimal?', back: 'F = 15, also FF = 15·16 + 15 = 255\nMaximalwert eines Bytes (8 Bit)' },
          { front: 'Was ist ein Bit?', back: 'Kleinste Informationseinheit: 0 oder 1\nBit = Binary Digit\n8 Bit = 1 Byte' },
          { front: 'Wie viele Werte kann 1 Byte speichern?', back: '2⁸ = 256 verschiedene Werte (0–255)' },
          { front: 'Was ist ein Nibble?', back: '4 Bit = 1 Nibble\nKann 2⁴ = 16 Werte darstellen (0–15)\nEntspricht einer Hex-Ziffer' },
          { front: 'Was bedeutet Zweierkomplement?', back: 'Darstellung negativer Zahlen in Binär:\n1. Bits invertieren (NOT)\n2. 1 addieren\nBeispiel: −3 in 4-Bit: 0011 → 1100 → 1101' },
        ],
        quiz: [
          { question: 'Was ist 1101 (Binär) in Dezimal?', options: ['11', '12', '13', '14'], correctIndex: 2 },
          { question: 'Was ist 10 (Dezimal) in Binär?', options: ['1000', '1001', '1010', '1100'], correctIndex: 2 },
          { question: 'Wie viel Bit hat 1 Byte?', options: ['4', '8', '16', '32'], correctIndex: 1 },
          { question: 'Was ist 0xFF in Dezimal?', options: ['15', '128', '255', '256'], correctIndex: 2 },
          { question: 'Wie viele Werte kann 1 Byte darstellen?', options: ['128', '255', '256', '512'], correctIndex: 2 },
          { question: 'Was ist 1111 0000 (Binär) in Hex?', options: ['F0', '0F', 'FF', 'E0'], correctIndex: 0 },
          { question: '1 Nibble = ?', options: ['1 Bit', '4 Bit', '8 Bit', '16 Bit'], correctIndex: 1 },
          { question: 'Was ist 255 in Hexadezimal?', options: ['FA', 'FE', 'FF', 'EF'], correctIndex: 2 },
          { question: 'Basis des Hexadezimalsystems?', options: ['2', '8', '10', '16'], correctIndex: 3 },
          { question: 'Was bedeutet F in Hexadezimal?', options: ['12', '13', '14', '15'], correctIndex: 3 },
        ],
      },
      {
        id: 'logikgatter',
        name: 'Logikgatter',
        emoji: '🔌',
        description: 'AND, OR, NOT, XOR, Wahrheitstabellen',
        flashcards: [
          { front: 'AND-Gatter', back: 'Ausgang = 1, nur wenn BEIDE Eingänge = 1\nWahrheitstabelle:\n0 AND 0 = 0\n0 AND 1 = 0\n1 AND 0 = 0\n1 AND 1 = 1\nSymbol: · oder ∧' },
          { front: 'OR-Gatter', back: 'Ausgang = 1, wenn MINDESTENS EIN Eingang = 1\nWahrheitstabelle:\n0 OR 0 = 0\n0 OR 1 = 1\n1 OR 0 = 1\n1 OR 1 = 1\nSymbol: + oder ∨' },
          { front: 'NOT-Gatter (Inverter)', back: 'Ausgang = Gegenteil des Eingangs\nWahrheitstabelle:\nNOT 0 = 1\nNOT 1 = 0\nSymbol: ¬ oder ein kleiner Kreis' },
          { front: 'XOR-Gatter (Exklusiv-OR)', back: 'Ausgang = 1, wenn Eingänge VERSCHIEDEN sind\nWahrheitstabelle:\n0 XOR 0 = 0\n0 XOR 1 = 1\n1 XOR 0 = 1\n1 XOR 1 = 0\nSymbol: ⊕' },
          { front: 'NAND-Gatter', back: 'Negiertes AND: Ausgang = NOT(A AND B)\n0 NAND 0 = 1\n0 NAND 1 = 1\n1 NAND 0 = 1\n1 NAND 1 = 0\nWichtigkeit: Aus NAND lässt sich ALLES bauen!' },
          { front: 'NOR-Gatter', back: 'Negiertes OR: Ausgang = NOT(A OR B)\n0 NOR 0 = 1\n0 NOR 1 = 0\n1 NOR 0 = 0\n1 NOR 1 = 0' },
          { front: 'Boolesche Algebra – Grundregeln', back: 'A AND 0 = 0\nA AND 1 = A\nA OR 0 = A\nA OR 1 = 1\nA AND A = A\nA OR A = A\nA AND NOT(A) = 0\nA OR NOT(A) = 1' },
          { front: 'De Morgansche Gesetze', back: 'NOT(A AND B) = NOT(A) OR NOT(B)\nNOT(A OR B) = NOT(A) AND NOT(B)\nWichtig für das Vereinfachen von Ausdrücken!' },
        ],
        quiz: [
          { question: '1 AND 0 = ?', options: ['0', '1', 'X', 'Z'], correctIndex: 0 },
          { question: '1 OR 0 = ?', options: ['0', '1', '10', '−1'], correctIndex: 1 },
          { question: 'NOT 1 = ?', options: ['1', '0', '−1', '2'], correctIndex: 1 },
          { question: '1 XOR 1 = ?', options: ['0', '1', '2', 'X'], correctIndex: 0 },
          { question: 'Welches Gatter liefert 1 nur wenn BEIDE Eingänge 1 sind?', options: ['OR', 'XOR', 'AND', 'NOT'], correctIndex: 2 },
          { question: '0 NAND 0 = ?', options: ['0', '1', 'X', '−1'], correctIndex: 1 },
          { question: 'Welches universelle Gatter kann ALLE anderen ersetzen?', options: ['OR', 'AND', 'XOR', 'NAND'], correctIndex: 3 },
          { question: 'NOT(A AND B) = ? (De Morgan)', options: ['NOT(A) AND NOT(B)', 'NOT(A) OR NOT(B)', 'A OR B', 'NOT(A OR B)'], correctIndex: 1 },
          { question: '0 XOR 1 = ?', options: ['0', '1', 'X', '−1'], correctIndex: 1 },
          { question: 'A OR 1 = ?', options: ['A', '0', '1', 'A+1'], correctIndex: 2 },
        ],
      },
      {
        id: 'netzwerke',
        name: 'Netzwerkgrundlagen',
        emoji: '🌐',
        description: 'IP, MAC, OSI-Modell, Protokolle',
        flashcards: [
          { front: 'Was ist eine IP-Adresse?', back: 'Eindeutige Adresse eines Geräts im Netzwerk\nIPv4: 4 Zahlen (0–255), z.B. 192.168.1.1\nIPv6: 8 Hex-Gruppen, z.B. 2001:0db8::1' },
          { front: 'Was ist eine MAC-Adresse?', back: 'Hardware-Adresse einer Netzwerkkarte\n48 Bit, 6 Hex-Paare: AA:BB:CC:DD:EE:FF\nEindeutig weltweit – wird vom Hersteller vergeben' },
          { front: 'OSI-Modell (7 Schichten)', back: '7 Anwendung (HTTP, FTP)\n6 Darstellung (SSL)\n5 Sitzung\n4 Transport (TCP, UDP)\n3 Netzwerk (IP)\n2 Sicherung (MAC, Ethernet)\n1 Bitübertragung (Kabel, WLAN)' },
          { front: 'TCP vs. UDP', back: 'TCP: Verbindungsorientiert, zuverlässig, langsamer\n→ Webseiten, Dateiübertragung\nUDP: Verbindungslos, schnell, kein Fehlercheck\n→ Streaming, Gaming, VoIP' },
          { front: 'Was ist eine Subnetzmaske?', back: 'Teilt IP in Netz- und Hostteil\nBeispiel: 255.255.255.0 → /24 (24 Bits für Netz)\nPrivate Netze: 192.168.x.x, 10.x.x.x, 172.16–31.x.x' },
          { front: 'Was macht ein Switch?', back: 'Verbindet Geräte im lokalen Netz (LAN)\nArbeitet auf Schicht 2 (MAC-Adressen)\nLernt welches Gerät an welchem Port hängt' },
          { front: 'Was macht ein Router?', back: 'Verbindet verschiedene Netzwerke\nArbeitet auf Schicht 3 (IP-Adressen)\nLeitet Pakete zwischen Netzwerken weiter\nz.B. LAN ↔ Internet' },
          { front: 'Was ist DNS?', back: 'Domain Name System – "Telefonbuch des Internets"\nÜbersetzt Domainnamen in IP-Adressen\nwww.google.ch → 142.250.xxx.xxx' },
        ],
        quiz: [
          { question: 'Auf welcher OSI-Schicht arbeitet IP?', options: ['Schicht 1', 'Schicht 2', 'Schicht 3', 'Schicht 4'], correctIndex: 2 },
          { question: 'Wie viele Bit hat eine IPv4-Adresse?', options: ['16', '32', '48', '64'], correctIndex: 1 },
          { question: 'Was unterscheidet TCP von UDP?', options: ['TCP ist schneller', 'UDP ist zuverlässiger', 'TCP ist verbindungsorientiert', 'UDP nutzt IP-Adressen'], correctIndex: 2 },
          { question: 'Was ist eine MAC-Adresse?', options: ['IP-Adresse im Internet', 'Hardware-Adresse einer Netzwerkkarte', 'Adresse des Routers', 'DNS-Name eines Geräts'], correctIndex: 1 },
          { question: 'Was macht DNS?', options: ['IP-Pakete weiterleiten', 'Domain in IP-Adresse übersetzen', 'Verbindungen verschlüsseln', 'MAC-Adressen lernen'], correctIndex: 1 },
          { question: 'Auf welcher OSI-Schicht arbeitet ein Switch?', options: ['Schicht 1', 'Schicht 2', 'Schicht 3', 'Schicht 7'], correctIndex: 1 },
          { question: 'Welches Protokoll ist für Gaming/Streaming besser geeignet?', options: ['TCP', 'FTP', 'UDP', 'HTTP'], correctIndex: 2 },
          { question: 'Was ist 192.168.1.1 für eine Art Adresse?', options: ['MAC-Adresse', 'IPv6-Adresse', 'Private IPv4-Adresse', 'DNS-Server'], correctIndex: 2 },
        ],
      },
    ],
  },

  // ──────────────────────────────────────────────
  //  ELEKTRONIK
  // ──────────────────────────────────────────────
  {
    id: 'elektronik',
    name: 'Elektronik',
    emoji: '⚡',
    color: '#10b981',
    gradient: 'linear-gradient(135deg, #059669, #34d399)',
    topics: [
      {
        id: 'ohm',
        name: "Ohm'sches Gesetz",
        emoji: '🔋',
        description: 'U = R · I und Leistung P',
        flashcards: [
          { front: "Ohm'sches Gesetz", back: 'U = R · I\nU = Spannung in Volt (V)\nR = Widerstand in Ohm (Ω)\nI = Stromstärke in Ampere (A)' },
          { front: 'Wie berechnet man R?', back: 'R = U / I\nEinheit: Ohm (Ω)\nBeispiel: U=12V, I=2A → R = 12/2 = 6 Ω' },
          { front: 'Wie berechnet man I?', back: 'I = U / R\nEinheit: Ampere (A)\nBeispiel: U=24V, R=8Ω → I = 24/8 = 3 A' },
          { front: 'Elektrische Leistung P', back: 'P = U · I\nEinheit: Watt (W)\nAlternativ: P = U²/R  oder  P = I²·R' },
          { front: 'Reihenschaltung – Widerstände', back: 'Gesamt-R = R₁ + R₂ + R₃ + ...\nStrom I überall gleich\nSpannungen addieren sich: U = U₁ + U₂ + U₃' },
          { front: 'Parallelschaltung – Widerstände', back: '1/R_ges = 1/R₁ + 1/R₂ + ...\nSpannung U überall gleich\nStröme addieren sich: I = I₁ + I₂ + I₃' },
          { front: 'Was ist Kirchhoffs Spannungsgesetz (KVG)?', back: 'Die Summe aller Spannungen in einem Maschenumlauf = 0\nΣU = 0\nEnergie-Erhaltung in der Schaltung' },
          { front: 'Was ist Kirchhoffs Stromgesetz (KSG)?', back: 'Die Summe aller Ströme in einem Knoten = 0\nΣI = 0 (Zufliessend = Abfliessend)\nLadungserhaltung im Knoten' },
          { front: 'Elektrische Energie W', back: 'W = P · t\nW = Energie in Wattstunden (Wh) oder Joule (J)\nt = Zeit in Stunden oder Sekunden\nKilowattstunde: 1 kWh = 3,6 MJ' },
          { front: 'Was ist der Innenwiderstand?', back: 'Jede reale Spannungsquelle hat einen Innenwiderstand Ri\nU_Klemme = U_Leerlauf − I · Ri\nBei Last sinkt die Klemmenspannung' },
        ],
        quiz: [
          { question: 'U=12V, R=4Ω – welcher Strom I fliesst?', options: ['48 A', '3 A', '0,33 A', '8 A'], correctIndex: 1 },
          { question: 'I=2A, R=6Ω – welche Spannung U?', options: ['3 V', '8 V', '12 V', '4 V'], correctIndex: 2 },
          { question: 'U=24V, I=3A – welche Leistung P?', options: ['8 W', '21 W', '27 W', '72 W'], correctIndex: 3 },
          { question: 'Reihenschaltung: R₁=10Ω, R₂=20Ω – Gesamt-R?', options: ['10 Ω', '15 Ω', '30 Ω', '200 Ω'], correctIndex: 2 },
          { question: 'Parallelschaltung: R₁=R₂=20Ω – Gesamt-R?', options: ['40 Ω', '20 Ω', '10 Ω', '5 Ω'], correctIndex: 2 },
          { question: 'Was sagt Kirchhoffs Stromgesetz?', options: ['Σ U = 0 in der Masche', 'Σ I = 0 im Knoten', 'P = U · I', 'U = R · I'], correctIndex: 1 },
          { question: 'Einheit der elektrischen Leistung?', options: ['Volt', 'Ampere', 'Ohm', 'Watt'], correctIndex: 3 },
          { question: 'U=230V, I=5A – welche Leistung P?', options: ['235 W', '46 W', '1150 W', '1000 W'], correctIndex: 2 },
        ],
      },
    ],
  },
];
