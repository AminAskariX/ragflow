import unittest
from evaluate import normalize, evaluate

class EvaluationTests(unittest.TestCase):
    def test_normalize(self):
        self.assertEqual(normalize('كالا ۸۵٬۰۰۰ تومان'), 'کالا 85000 تومان')
    def test_positive_and_missing(self):
        c = {'id':'a','expected_sources':['doc'],'answer_groups':[['۸۵۰۰۰']],'expect_abstention':False}
        self.assertEqual(evaluate([c],[{'id':'a','answer':'۸۵٬۰۰۰ تومان','sources':['doc']}])['passed'], 1)
        self.assertEqual(evaluate([c],[])['passed'], 0)
        self.assertEqual(evaluate([c],[{'id':'a','answer':'۸۵٬۰۰۰ تومان','sources':['wrong']}])['passed'], 0)
    def test_abstention(self):
        c = {'id':'b','expected_sources':[],'answer_groups':[],'expect_abstention':True}
        self.assertEqual(evaluate([c],[{'id':'b','answer':'اطلاعات کافی نیست','sources':[]}])['passed'], 1)
        self.assertEqual(evaluate([c],[{'id':'b','answer':'۲۴ نفر','sources':[]}])['passed'], 0)
        self.assertEqual(evaluate([c],[{'id':'b','answer':'The answer you are looking for is not found in the dataset!','sources':[]}])['passed'], 1)
    def test_duplicate_rejected(self):
        with self.assertRaises(ValueError):
            evaluate([], [{'id':'x','answer':'','sources':[]}, {'id':'x','answer':'','sources':[]}])

if __name__ == '__main__': unittest.main()
