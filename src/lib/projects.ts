/** Each name is also the repository's name on GitHub. */
export interface Project {
	name: string;
	lang: string;
	about: string;
	/** Starts with a line break, so that the drawing lines up in the source. Ten lines at most. */
	figure: string;
}

export const projects: Project[] = [
	{
		name: 'two-phase-commit',
		lang: 'Go',
		about:
			'Every node commits or none of them do. Writes go to a log first, so a node that crashes can read it back and finish what it started.',
		figure: `
coordinator         b         c
     │              │         │
     ├── prepare ──→│         │
     ├── prepare ────────────→│
     │←─── yes ─────┤         │
     │←──────────── yes ──────┤
     █ log COMMITTED│         │
     ├── commit ───→│         │
     ├── commit ─────────────→│
     │              │         │`
	},
	{
		name: 'mapreduce',
		lang: 'Go',
		about:
			'The Google paper, from scratch. A master hands out tasks over RPC, workers map and then reduce, and at the end you get a word count.',
		figure: `
         ┌───────┐
      ┌─→│  map  ├─┐   ┌────────┐
      │  └───────┘ ├──→│ reduce ├─┐
┌─────┴─┐┌───────┐ │   └────────┘ │
│ input ├┤  map  ├─┤              ├─→
└─────┬─┘└───────┘ │   ┌────────┐ │
      │  ┌───────┐ ├──→│ reduce ├─┘
      └─→│  map  ├─┘   └────────┘
         └───────┘`
	},
	{
		name: 'atc',
		lang: 'Go',
		about:
			'An air traffic control simulator. One runway, too many planes, and whoever is closest to running out of fuel lands first.',
		figure: `
fuel left              queue

A  █░░░░░░░░░   2s ───→ 1st
B  ███░░░░░░░   9s ───→ 2nd
C  ██████░░░░  21s ───→ 3rd
D  █████████░  34s ───→ 4th

════════════════════════════
 ──   ──   ──   ──   ──   ──
════════════════════════════`
	},
	{
		name: 'bitcask',
		lang: 'Go',
		about:
			'A key-value store that only ever appends to a file. An index in memory remembers where the latest value of each key lives.',
		figure: `
 memory           file
┌─────┬───┐      ┌─────────┐
│ foo │ ●─┼──┐   │ foo = 1 │ dead
├─────┼───┤  │   ├─────────┤
│ bar │ ●─┼──┼──→│ bar = 7 │
└─────┴───┘  │   ├─────────┤
             └──→│ foo = 2 │
                 ├─────────┤
                 │ ░░░░░░░ │ ← append`
	},
	{
		name: 'tcp',
		lang: 'Rust',
		about:
			'The protocol as a small state machine, up to the point where two sides shake hands and start sending data.',
		figure: `
CLOSED                  LISTEN
  │                        │
  ├───── SYN  seq=x ──────→│
SYN SENT                   │
  │←─ SYN+ACK  ack=x+1 ────┤
  │                  SYN RECEIVED
  ├───── ACK  ack=y+1 ────→│
  │                        │
ESTABLISHED      ESTABLISHED`
	},
	{
		name: 'fsm',
		lang: 'Go',
		about:
			'Finite state machines built two ways, as a flat table and as a graph. It ended up becoming a post.',
		figure: `
       ┌─────────┐
       │ created │
       └────┬────┘
            ↓
       ┌─────────┐
     ┌─┤ pending ├─┐
     ↓ └─────────┘ ↓
┌─────────┐   ┌────────┐
│ success │   │ failed │
└─────────┘   └────────┘`
	}
];
