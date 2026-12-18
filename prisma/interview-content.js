// Prompts are paraphrased from the linked candidate accounts.
// Sample answers and checklists are original study material.
const philips = 'https://www.jointaro.com/interviews/companies/philips/experiences/software-technologist-i-bengaluru-karnataka-march-1-2019-accepted-offer-positive-02ecdfad/';
const phonePe = 'https://www.geeksforgeeks.org/interview-experiences/phonepe-interview-experience-1/';
const walmart = 'https://www.interviewquery.com/guides/walmart-software-engineer/experiences/13359';
const salesforce = 'https://interviewexperiences.in/experience/salesforce/salesforce-smts-frontend-interview-experience';
const saksoft = 'https://javascript.plainenglish.io/react-interview-experience-august-2025-saksoft-ltd-part-1-f4150f040f09';
const amazonDataScience = 'https://leetcode.com/discuss/post/1728249/interview-experience-amazon-data-scientist-ii-intern/';
const microsoftCoding = 'https://leetcode.com/discuss/post/514700/microsoft-onsite-atlanta-reject/';
const pwcBackend = 'https://www.jointaro.com/interviews/companies/pwc/experiences/software-developer-associate-guadalajara-jalisco-october-1-2023-no-offer-negative-b9db8b76/';

const interview = (company, title, prompt, sampleAnswer, keyPoints, sourceUrl, scenario = null) => ({
  company, title, prompt, sampleAnswer, keyPoints, sourceUrl, scenario,
});

export const interviewCases = {
  encapsulation: [
    interview(
      'Philips', 'Abstraction and encapsulation',
      'How do abstraction and encapsulation differ? Demonstrate both with a class from a real application.',
      'Encapsulation keeps state and its rules together. A BankAccount keeps its balance private and permits changes through validated deposit and withdrawal methods. Abstraction exposes useful operations while hiding details such as how transactions are recorded. A caller can use those operations without knowing the implementation.',
      ['Distinguish the two concepts.', 'Protect the object from invalid state.', 'Use one consistent example.'],
      philips,
    ),
    interview(
      'Freshworks', 'Class and object design',
      'How is a class different from an object, and how would you apply encapsulation when designing one?',
      'A class defines the available state and behavior; an object is a particular instance. For a shopping cart, I would keep items private and provide operations to add, remove, or change quantities. Each cart has its own items, while the class defines the shared rules.',
      ['Explain class versus instance.', 'Use a concrete application object.', 'Show how the interface protects state.'],
      'https://www.jointaro.com/interviews/companies/freshworks/experiences/software-development-engineer-1-chennai-tamil-nadu-march-23-2018-no-offer-neutral-8c65e2e0/',
    ),
  ],
  'version-control': [
    interview(
      'Visa', 'Updating a feature branch',
      'Changes landed on main while you were working on a feature branch. How would you incorporate them and handle a merge conflict?',
      'Fetch recent commits, update my feature branch to include any teammate changes, then merge origin/main into it. For a conflict, inspect the competing changes and edit the affected code so both intended behaviors survive. Stage the resolution, finish the merge, run relevant tests, and push for review.',
      ['Bring the feature branch up to date.', 'Resolve the conflicting code deliberately.', 'Test before pushing.'],
      'https://www.geeksforgeeks.org/interview-experiences/visa-interview-experience-for-new-graduate-software-engineer-2025/',
    ),
    interview(
      'PhonePe', 'Git workflow on a team',
      'Explain the branching workflow from one of your projects. How do you organize feature branches and safely integrate teammates’ work?',
      'Keep main stable, create a short-lived branch per feature, make meaningful commits, and open a pull request. Review the changes and run tests before merging. When changes overlap, coordinate with the other developer and verify that the combined result works.',
      ['Describe a feature branch and commits.', 'Explain the review and merging process.', 'Address collaboration and verification.'],
      phonePe,
    ),
  ],
  'unit-testing': [
    interview(
      'Walmart', 'Choosing a test level',
      'Using a project of your own as an example, explain the roles of unit, functional, and integration tests.',
      'For an online shop, a unit test can check a discount calculation in isolation. An integration test can check that the checkout API persists the correctly discounted order. A functional test can verify that a shopper completes checkout and sees the expected amount. Each catches a different kind of failure.',
      ['Identify each test level.', 'Give practical examples.', 'Explain what each test validates.'],
      walmart,
    ),
    interview(
      'Amazon', 'Testing a bank transaction',
      'What test cases would you design for a banking transaction feature? Include normal behavior and failure cases.',
      'Check a successful transfer and verify both balances. Test insufficient funds, an invalid amount, and a transfer to a missing account. Test a repeated request and a failure during transfer to ensure money is neither duplicated nor lost. Use unit tests for validation and an integration test for the balance updates.',
      ['Cover positive and negative cases.', 'Test amount boundaries and repeated requests.', 'Verify balances and atomicity.'],
      'https://www.jointaro.com/interviews/companies/amazon/experiences/quality-assurance-engineer-visakhapatnam-august-1-2022-no-offer-negative-52a9d989/',
    ),
  ],
  'single-responsibility': [
    interview(
      'Virtusa', 'Applying single responsibility',
      'Show how you would implement the single responsibility principle in a short program or class design.',
      'For invoice processing, I would put the calculation in an InvoiceCalculator and delivery in an InvoiceSender. InvoiceCalculator changes when pricing rules change; InvoiceSender changes when the delivery mechanism changes. A small service can coordinate the two without owning their separate rules.',
      ['Identify separate reasons for change.', 'Show practical class or function boundaries.', 'Keep the coordinating code simple.'],
      'https://www.jointaro.com/interviews/companies/virtusa/experiences/tech-lead-bengaluru-karnataka-june-1-2025-no-offer-positive-4988a485/',
    ),
    interview(
      'Philips', 'Responsibility versus access control',
      'Compare the single responsibility principle with encapsulation, giving an example of how a class can follow one and still violate the other.',
      'Single responsibility is about why a component must change. Encapsulation is about how its internal state and rules are exposed. A class might make every field private but combine invoice pricing and email delivery, so it protects its state while doing unrelated jobs. A focused cart class could still expose a mutable item list and break encapsulation.',
      ['Give the purpose of each principle.', 'Explain why they are independent.', 'Show a concrete example.'],
      philips,
    ),
  ],
  'supervised-learning': [
    interview(
      'Amazon', 'Supervised and unsupervised models',
      'In what situations would you choose supervised learning over unsupervised learning? Explain how available labels influence that choice.',
      'Use supervised learning when examples have a known target, such as historical emails marked spam or clean. The model learns to predict that target. Use unsupervised methods when the goal is to discover patterns without target labels, for example grouping customers by usage behavior.',
      ['Discuss labeled and unlabeled data.', 'Explain both learning objectives.', 'Give one appropriate use case for each.'],
      'https://www.geeksforgeeks.org/interview-experiences/interview-experience-at-amazon-ml-intern-position-2025/',
    ),
    interview(
      'Amazon', 'Predicting disabled warehouse robots',
      'Given warehouse robot data, how would you decide between classification and regression to study robot shutdowns? How would you handle missing or high-dimensional input data?',
      'First define the output. Predicting whether a robot is disabled is binary classification; predicting its time until shutdown is a numeric task. Identify which features are available before the event, impute missing values using training data, and start with a baseline. Use feature selection or regularization if too many inputs harm validation performance.',
      ['Define the target before choosing a model.', 'Handle missing values without leakage.', 'Discuss a baseline and high-dimensional features.'],
      'https://www.interviewquery.com/guides/amazon-data-scientist/experiences/8225',
    ),
  ],
  'train-test-split': [
    interview(
      'PwC', 'Explaining a 70/30 split',
      'Why might you choose a 70/30 division between training and testing data in a project, and under what circumstances would you reconsider that choice?',
      'It reserves most records for fitting and enough for estimating performance on unseen cases. I would choose the ratio based on dataset size and the reliability of evaluation, not a fixed rule. Use stratification for rare classes, chronological splits for future predictions, and separate validation if settings need tuning.',
      ['Explain the purpose of each split.', 'Consider sample size and representativeness.', 'Avoid choosing the split mechanically.'],
      'https://www.jointaro.com/interviews/companies/pwc/experiences/data-engineer-united-states-august-17-2026-accepted-offer-positive-8b31e870/',
    ),
    interview(
      'Mixpanel', 'Validating retention predictions',
      'You propose using product activity to predict retention. How would you demonstrate that those features really predict future user behavior?',
      'Define retention and a feature observation period that ends before the predicted outcome. Train on earlier signup cohorts and validate on a later cohort, comparing a simple baseline and a model with the features. Check for leakage and measure how performance changes when important features are removed.',
      ['Define the feature and prediction periods.', 'Evaluate on unseen users or a later cohort.', 'Compare against a baseline and check leakage.'],
      'https://prachub.com/interview-experiences/mixpanel-data-scientist-interview-experience-pandas-tasks-and-open-ended-retention-prediction',
    ),
  ],
  overfitting: [
    interview(
      'Amazon', 'Comparing two fitted models',
      'You have two models with fitting and evaluation functions plus training and test datasets. How would you compare them and recognize signs of overfitting?',
      'Fit both models on the same training set. Select a meaningful metric and compare results over the same validation splits. A model performing far better on training data than unseen data may have memorized training patterns; also check preprocessing, leakage and sampling. Use the untouched test dataset only for final evaluation.',
      ['Use a fair evaluation setup.', 'Investigate the train/validation gap.', 'Keep final test data held out.'],
      'https://www.geeksforgeeks.org/interview-experiences/amazon-interview-experience-for-applied-scientist/',
    ),
    interview(
      'Amazon', 'Regularization and model fit',
      'How does the strength of regularization in a regression model affect bias, variance, and its ability to generalize?',
      'Regularization penalizes large coefficients and limits the flexibility of the model. Too little can allow fitting noise, while too much can produce underfitting and high bias. Compare candidate strengths using validation data to balance these effects, then evaluate the selected model on separate test examples.',
      ['Explain why the coefficient penalty affects complexity.', 'Relate weak and strong settings to overfitting and underfitting.', 'Explain how to tune the setting.'],
      amazonDataScience,
    ),
  ],
  'classification-metrics': [
    interview(
      'Microsoft', 'Evaluating an image search API',
      'An API returns image IDs predicted to contain a particular object. Given the true labels, how would you calculate precision and recall and deal with invalid or duplicate results?',
      'Use unique returned IDs that belong to the known image collection. True positives are the returned IDs whose labels are positive. Precision is true positives divided by the number of valid, unique returned IDs; recall divides by the total number of true positives in the dataset. Report unknown IDs and define how to handle empty results and API failures separately.',
      ['Use the correct denominator for each metric.', 'Deduplicate results and reject unknown IDs.', 'State how empty and failed responses are handled.'],
      'https://prachub.com/interview-questions/compute-precision-recall-from-a-flaky-top-k-api',
    ),
    interview(
      'Amazon', 'Interpreting precision and recall',
      'What do precision and recall tell you about a classification model in practice? Explain when improving one metric might reduce the other.',
      'Precision tells me how often the model is right when it predicts the positive class. Recall tells me how many actual positives it detects. For spam, lowering the threshold may catch more unwanted mail but also flag normal messages. Choose a threshold that reflects the cost of both error types.',
      ['Explain both metrics in everyday terms.', 'Use a realistic example.', 'Describe the threshold trade-off.'],
      amazonDataScience,
    ),
  ],
  'rest-apis': [
    interview(
      'PwC', 'Path and query parameters',
      'How do path parameters differ from query parameters in a REST API, and when would you choose either one?',
      'A path parameter is useful for identifying a resource, for example /orders/42. Query parameters modify the request, such as /orders?status=paid&page=2. The server should validate both and return a suitable status when a resource is missing or a query is invalid.',
      ['Distinguish identification from filtering or pagination.', 'Give working URL examples.', 'Explain how the server validates input.'],
      pwcBackend,
    ),
    interview(
      'Nokia', 'Idempotent HTTP methods',
      'Which HTTP operations are idempotent? Explain why that property matters when a client retries a request after a timeout.',
      'Idempotency means that repeating the same request has the same intended effect on server state. GET, PUT and DELETE have that property by specification. POST is generally not idempotent: retrying a create operation could create a second record. An API can provide a stable idempotency key and enforce uniqueness to support safe retries.',
      ['Explain the property in terms of server state.', 'Identify relevant HTTP methods.', 'Connect idempotency to retries and duplicate writes.'],
      'https://www.jointaro.com/interviews/companies/nokia/experiences/software-engineer-bengaluru-karnataka-november-1-2021-accepted-offer-positive-c695caf8/',
    ),
  ],
  'http-status-codes': [
    interview(
      'PhonePe', 'Reading API responses',
      'Explain the main parts of an HTTP request and response. How would an application interpret 200, 404, and 500 responses?',
      'A request contains a method and target, headers, and optionally a body. A response contains a status, headers, and optionally a body. 200 indicates success, 404 indicates the requested resource was not found, and 500 indicates an unexpected server problem. A frontend should present a suitable state for each result.',
      ['Describe the parts of a request and response.', 'Interpret all three status codes.', 'Connect statuses to UI or API behavior.'],
      phonePe,
    ),
    interview(
      'Bank of America', 'HTTP status categories',
      'What do the five HTTP status-code classes signify? Give common examples and explain how a client should react to each category.',
      '1xx responses provide interim information; 2xx means success; 3xx directs the client to take another action such as following a redirect. 4xx indicates the request cannot be fulfilled as sent, for example missing authentication or an invalid resource. 5xx signals a server failure. A client handles each according to its specific code and the action requested.',
      ['Explain the five code categories.', 'Provide correct representative examples.', 'Describe suitable client behavior.'],
      'https://www.jointaro.com/interviews/companies/bank-of-america/experiences/software-engineer-ireland-may-1-2016-accepted-offer-positive-d73ba45f/',
    ),
  ],
  'semantic-html': [
    interview(
      'Salesforce', 'Using semantic HTML',
      'Why would you choose semantic HTML elements when building a page? How does that choice improve accessibility and document structure?',
      'Elements such as header, nav, main, article, and button communicate the purpose of content to browsers and assistive technology. A proper heading hierarchy and landmark regions help users navigate with a screen reader. Native buttons and links also provide their expected keyboard and activation behavior.',
      ['Connect elements to their purpose.', 'Give practical markup examples.', 'Explain accessibility and navigation benefits.'],
      salesforce,
    ),
    interview(
      'Saksoft', 'When to use a div',
      'Is the div element semantic? Describe when a generic container is appropriate and when you would choose a more specific HTML element.',
      'A div provides grouping without a specific document role. It is useful for layout or styling when there is no more meaningful element. Use native links for navigation, buttons for actions, and sectioning or landmark elements when their meaning matches the content. This also gives assistive technology more useful information.',
      ['Explain the meaning of a generic container.', 'Select native semantic elements where appropriate.', 'Give a concrete example.'],
      saksoft,
    ),
  ],
  'css-flexbox': [
    interview(
      'Salesforce', 'Flexbox or Grid?',
      'Compare CSS Flexbox with Grid. How would you decide which to use for a responsive layout?',
      'Flexbox distributes space mainly along one axis, which is useful for a row of navigation controls or cards that can wrap. Grid defines tracks across rows and columns and is useful for a larger page structure. For a card area, Grid can maintain aligned columns; Flexbox can make individual card contents align or wrap naturally.',
      ['Distinguish the layout models.', 'Give an appropriate use case for each.', 'Explain a responsive layout decision.'],
      salesforce,
    ),
    interview(
      'Saksoft', 'Centering a page element',
      'How would you use CSS to place a div in the exact center of the browser viewport?',
      'Set a parent to display: flex and min-height: 100vh. Use justify-content: center and align-items: center to center the child on both axes. Remove the body margin if the parent fills the page. Check that the child fits at narrow viewport widths.',
      ['Give a practical Flexbox solution.', 'Explain what each alignment property does.', 'Account for the available container height.'],
      saksoft,
    ),
  ],
  'stacks-and-queues': [
    interview(
      'Microsoft', 'Evaluating postfix expressions',
      'How would you evaluate an arithmetic expression written in reverse Polish notation? Trace the tokens 8, 2, /, 3, - and explain the complexity.',
      'Use a stack. Push numbers, then pop the right operand and the left operand when encountering an operator. The division leaves 4; the final subtraction leaves 1. Process each token once for O(n) time and O(n) maximum auxiliary space.',
      ['Choose an appropriate stack representation.', 'Handle non-commutative operators in the correct order.', 'Trace the result and state complexity.'],
      'https://leetcode.com/discuss/post/1744559/microsoft-phone-evaluate-reverse-polish-notation/',
    ),
    interview(
      'Rubrik', 'Implementing a circular queue',
      'Design a fixed-capacity queue backed by an array. How would you implement insertion and removal and distinguish full from empty after the indexes wrap?',
      'Maintain a head index and count. Insert at (head + count) modulo capacity. On removal, advance head modulo capacity. Count zero is empty and count equal to capacity is full. Both operations take constant time without shifting entries.',
      ['Maintain FIFO order and wraparound.', 'Represent full and empty unambiguously.', 'State the insertion and removal costs.'],
      'https://leetcode.com/discuss/post/1457983/Rubrik-or-Software-Engineer-%28Entry-Level%29-or-Palo-Alto-or-September-2021-or-Reject/',
    ),
  ],
  'big-o': [
    interview(
      'Microsoft', 'Grouping anagrams efficiently',
      'How can you group strings containing the same letters without comparing every possible pair? Analyze the time complexity of your approach.',
      'Build a hash map keyed by each word with its characters sorted. Words with the same key belong together. For n words of length at most k, sorting takes O(n × k log k). For a fixed alphabet, a character-count key instead can make processing linear in total input size on average.',
      ['Select a valid common key.', 'Use a hashmap to avoid pairwise comparisons.', 'Account for the work performed on each string.'],
      microsoftCoding,
    ),
    interview(
      'Microsoft', 'Finding the k most frequent elements',
      'Given a list of values, how would you find the k most frequent values? Compare sorting with a bounded heap in terms of running time.',
      'Count frequencies with a hash map in O(n) expected time. With m distinct elements, sorting their counts adds O(m log m). A min-heap of at most k elements can keep the leading values in O(m log k) for k greater than one. It needs O(k) additional space besides the frequency map.',
      ['Separate the counting and ranking costs.', 'Describe when a bounded heap helps.', 'State time and space requirements.'],
      microsoftCoding,
    ),
  ],
  recursion: [
    interview(
      'Google', 'Decoding a nested string',
      'Design a recursive algorithm to expand a string with nested repetition groups. For example, what should your algorithm return for 2[x3[y]]?',
      'Read the string from left to right, collecting literal characters and repeat counts. Recursively parse a bracketed group until its closing bracket, then repeat its decoded text. The inner 3[y] becomes yyy; repeating xyyy twice gives xyyyxyyy. Time must account for the expanded output size.',
      ['Define each call’s input and return value.', 'Identify the stopping condition.', 'Trace nested expansion and discuss output size.'],
      'https://leetcode.com/discuss/post/489169/google-phone-decode-string-collatz-conjecture/',
    ),
    interview(
      'Amazon', 'Generating balanced parentheses',
      'Generate every valid arrangement of n pairs of parentheses. How could recursion avoid building prefixes that can never form a balanced string?',
      'Keep the current prefix and the number of openings and closings used. Add an opening only while fewer than n have been used. Add a closing only when there are more openings than closings. At length 2n, record the result. This prevents invalid branches and produces all valid arrangements.',
      ['Define the recursive state.', 'Prevent impossible prefixes.', 'Specify when a complete answer is emitted.'],
      'https://leetcode.com/discuss/post/6361672/',
    ),
  ],
  'binary-search': [
    interview(
      'Meta', 'Finding the entire matching range',
      'A sorted array may contain repeated values. How can you locate the first and last occurrence of a target in logarithmic time, including the case where it is absent?',
      'Use binary search twice: find the first index whose value is at least the target, then the first index whose value exceeds it. Subtract one from the second index to obtain the last match. If the first index is outside the array or has a different value, return [-1, -1].',
      ['Describe two logarithmic boundary searches.', 'Do not scan through duplicate values.', 'Handle a missing target.'],
      'https://leetcode.com/discuss/post/1965245/meta-london-phone-binary-tree-vertical-order-first-and-last-position/',
    ),
    interview(
      'Amazon', 'Searching a rotated array',
      'How would you find a value in a sorted array that has been rotated, while retaining O(log n) running time? Assume the values are distinct.',
      'Compare the midpoint with both bounds to identify which half is sorted. If the target lies within the sorted half’s value range, continue in that half. Otherwise, continue in the other half. Check the middle value for equality first and return -1 if the bounds cross.',
      ['Identify the sorted half at each step.', 'Keep only the relevant search range.', 'Handle both found and absent targets.'],
      'https://leetcode.com/discuss/post/6797624/amazon-sde-1-interview-rejection-by-anon-jbgz/',
    ),
  ],
};
