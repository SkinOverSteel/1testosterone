// The projection coordinates match the 540 × 330 viewBox in Skeleton.astro.
// Numbering follows IUPAC–IUB 3S-1.1. Ring junctions belong to both rings.
export const carbons: [x: number, y: number, location: string, name: string, note: string][] = [
  [156,164,'Ring A','Start of the count','C1 sits between C10 and C2. Follow the numbers around the left edge of the ring to reach the ketone at C3.'],
  [104,194,'Ring A','Next to the ketone','C2 carries two hydrogens and joins C1 to the carbonyl carbon, C3. In estradiol it forms part of the aromatic ring.'],
  [104,254,'Ring A','The 3-ketone','The double bond to oxygen makes this a ketone. In estradiol the oxygen here belongs to a hydroxyl group on an aromatic ring.'],
  [156,284,'Ring A','The Δ⁴ bond','The superscript 4 marks the first carbon of the C4=C5 double bond. This bond sits next to the C3 ketone.'],
  [208,254,'Rings A and B','A change in DHT','C5 shares a double bond with C4. Reduction to DHT leaves a single bond and adds a hydrogen on the α face at C5.'],
  [260,284,'Ring B','Beyond the double bond','C6 is the first carbon after the C4=C5 bond. It carries two hydrogens and joins C5 to C7.'],
  [312,254,'Ring B','The lower edge','Two single bonds connect C7 to C6 and C8. Its other two bonds are to hydrogens omitted from the drawing.'],
  [312,194,'Rings B and C','A β hydrogen','C8 connects C7, C9 and C14. Its solid wedge places the hydrogen above the reference plane.'],
  [260,164,'Rings B and C','An α hydrogen','The hashed wedge places the hydrogen at C9 below the reference plane. The hydrogen at adjacent C8 points the other way.'],
  [208,194,'Rings A and B','Anchor for C19','C10 bonds to C1, C5, C9 and the C19 methyl group. Estradiol lacks that methyl group.'],
  [260,104,'Ring C','Into ring C','The next numbered carbon after C10 is across the ring at C11. C11 bonds to C9 and C12, with two hydrogens completing its valence.'],
  [312,74,'Ring C','Before the junction','C12 carries two hydrogens. The next carbon, C13, is shared between rings C and D.'],
  [364,104,'Rings C and D','Anchor for C18','C13 has four carbon neighbors. One is C18, the methyl carbon on the solid wedge above this junction.'],
  [364,164,'Rings C and D','The C/D junction','The hydrogen at C14 is α. The C18 methyl group attached to the neighboring C13 is β. They sit on opposite faces.'],
  [421,182.5,'Ring D','The five-membered ring','C15 connects C14 and C16. Following this ring takes five steps back to the same carbon, compared with six in rings A, B and C.'],
  [456,134,'Ring D','Beside the alcohol','C16 lies between C15 and the hydroxyl-bearing C17. Its two hydrogens are implicit.'],
  [421,85.5,'Ring D','The 17β alcohol','A ketone becomes a β-oriented alcohol here when androstenedione becomes testosterone. Its oxygen is the attachment site in testosterone esters.'],
  [364,44,'Attached to C13','The C18 methyl group','The wedge ends at a carbon carrying three hydrogens. Testosterone, DHT and estradiol all retain this methyl group.'],
  [208,134,'Attached to C10','The C19 methyl group','This carbon sits outside the four rings. Aromatase removes it during conversion to estradiol, leaving an 18-carbon steroid.'],
];
