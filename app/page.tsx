export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-4">One Testosterone</h1>
        <p className="text-xl mb-6 text-gray-600">One molecule. Many formulations.</p>
        
        <div className="prose prose-lg">
          <p className="lead">
            <a href="https://1testosterone.com" className="text-blue-600 hover:underline">1testosterone.com</a> is an independent scientific publishing project exploring the chemistry, physiology, pharmacology, and pharmaceutical delivery of testosterone.
          </p>
          
          <blockquote className="border-l-4 border-gray-300 pl-4 italic my-4">
            Identity is chemistry. Delivery is pharmacology. Equivalence requires evidence.
          </blockquote>
          
          <h2 className="text-2xl font-semibold mt-8 mb-4">The thesis</h2>
          <p>
            Endogenously produced testosterone and pharmaceutical <strong>unesterified testosterone</strong> have the same chemical identity. How the molecule is manufactured or delivered does not by itself make it a different hormone.
          </p>
          
          <p>
            Formulation, however, matters. Testosterone esters are distinct chemical compounds that function as prodrugs; ester hydrolysis releases testosterone. Transdermal products, injectable formulations, and other delivery systems can produce different patterns of exposure. <strong>Identical active molecules do not imply identical pharmacokinetics, physiology, clinical outcomes, or risks.</strong>
          </p>
          
          <p>
            The term <em>bioidentical</em> describes molecular identity, <strong>not</strong> proof of superior safety, efficacy, quality, or clinical equivalence. FDA-approved products and compounded preparations must also be distinguished on their own evidence and regulatory merits.
          </p>
        </div>
      </div>
    </main>
  );
}
