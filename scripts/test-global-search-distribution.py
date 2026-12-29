import unittest,tempfile,importlib.util,json
from pathlib import Path
spec=importlib.util.spec_from_file_location('dist',Path(__file__).with_name('global-search-distribution.py'))
d=importlib.util.module_from_spec(spec);spec.loader.exec_module(d)
U=d.BASE+'compare-ai-tools.html';V=d.BASE+'prompt-templates.html'
def page(u):return ('<html><head><link rel="canonical" href="'+u+'"></head></html>').encode()
def fetch(u):
 if u==d.BASE+d.KEYFILE:return d.KEY.encode()
 if u==d.BASE+'sitemap.xml':return ('<urlset><url><loc>'+U+'</loc></url><url><loc>'+V+'</loc></url></urlset>').encode()
 return page(u)
class Tests(unittest.TestCase):
 def test_changed_only_and_scope(self):
  self.assertEqual(d.changed_canonical_urls([U,V],{'compare-ai-tools.html','unrelated.js'}),[U])
  for bad in ['https://hmoses.github.io/other/',U+'?lang=EN',U+'#x']:
   with self.assertRaises(ValueError):d.canonical_file(bad)
 def test_exact_bytes(self):
  with self.assertRaises(ValueError):d.exact_live_record(U,page(U)+b'changed',fetch)
  self.assertEqual(d.exact_live_record(U,page(U),fetch)['url'],U)
 def test_one_request_receipt_and_pending(self):
  requests=[]
  with tempfile.TemporaryDirectory() as tmp:
   r=d.notify([U],Path(tmp),'prev','head',lambda f:page(U),fetch,lambda p:(requests.append(p) or 202))
   self.assertEqual(r['state'],'accepted_pending_key_verification');self.assertFalse(r['indexingConfirmed']);self.assertEqual(requests[0]['urlList'],[U])
   with self.assertRaises(FileExistsError):d.notify([U],Path(tmp),'prev','head',lambda f:page(U),fetch,lambda p:requests.append(p))
   self.assertEqual(len(requests),1)
 def test_uncertain_request_blocks_repeat(self):
  def fail(p):raise TimeoutError()
  with tempfile.TemporaryDirectory() as tmp:
   with self.assertRaises(TimeoutError):d.notify([U],Path(tmp),'prev','head',lambda f:page(U),fetch,fail)
   self.assertEqual(json.loads((Path(tmp)/'indexnow-head.json').read_text())['state'],'request_error_no_retry')
   with self.assertRaises(FileExistsError):d.notify([U],Path(tmp),'prev','head',lambda f:page(U),fetch,fail)
if __name__=='__main__':unittest.main()
