import assert from 'node:assert/strict';

export function testNames(clean) {
  const cases = [
    ['<>:"/\\|?*', '＜＞：＂／＼｜？＊'],
    ['#^[]', '＃＾［］'],
    ['比較: Mac/Windows?', '比較： Mac／Windows？'],
    ['日本語？😀', '日本語？😀'],
    ['AUX.txt', '_AUX.txt'], ['con', '_con'], ['LPT¹', '_LPT¹'],
    ['.hidden', '．hidden'], ['例. . ', '例．　．　'],
    ['a\nb', 'a b'], ['', 'Untitled'],
    ['a'.repeat(244) + '😀', 'a'.repeat(244)],
  ];
  for (const [input, expected] of cases) {
    assert.equal(clean(input), expected);
    assert.equal(clean(expected), expected);
  }
  console.log(cases.length + ' 件の変換テストに合格');
}
