ALTER TABLE "InterviewQuestion" ADD COLUMN "scenario" TEXT;

-- Add context to the original prompts on existing installations.
UPDATE "InterviewQuestion" AS question
SET "scenario" = examples.scenario
FROM "Topic" AS topic, (
  VALUES
    ('encapsulation', 'What is encapsulation, and why would you use it?', 'A teammate is reviewing a bank app. Any screen can change an account balance directly, so some updates skip validation.'),
    ('encapsulation', 'How would you keep a bank account from accepting a negative deposit?', 'You’re adding a deposit button to a banking app. During testing, entering a negative amount reduces the account balance.'),
    ('version-control', 'Why do teams use feature branches?', 'You start building a new checkout screen on the same day your teammate needs to ship a fix from main.'),
    ('version-control', 'What would you do when Git reports a merge conflict?', 'You and a teammate changed the same line of the sign-in form. Git stops the merge and shows both versions of the line.'),
    ('unit-testing', 'What is the difference between a unit test and an integration test?', 'An online shop is adding discount codes. The team wants one check for the discount calculation and another for whether checkout applies it.'),
    ('unit-testing', 'What makes a useful unit test?', 'Your teammate fixed an off-by-one bug in a free-shipping rule. They ask you to write a small test before the fix is merged.'),
    ('single-responsibility', 'How would you explain the Single Responsibility Principle?', 'Your team has a billing class that calculates each invoice and formats it as a PDF. The design team asks for a layout change.'),
    ('single-responsibility', 'How can you tell a class may have too many responsibilities?', 'The same file updates invoice totals, sends an email, and controls how the invoice looks. Small requests regularly send people to that file.'),
    ('supervised-learning', 'What is supervised learning?', 'A support team has thousands of older messages that agents already labeled as spam or normal. They want to sort new messages faster.'),
    ('supervised-learning', 'How are classification and regression different?', 'A property website wants two predictions: whether a listing is a rental or a sale, and what price it is likely to sell for.'),
    ('train-test-split', 'Why is a good training score not enough?', 'A teammate says a review classifier is ready because it correctly labels 98% of the reviews it was trained on.'),
    ('train-test-split', 'What is data leakage?', 'You’re predicting whether a subscription will renew. One column in your training data is the date a renewal payment was made.'),
    ('overfitting', 'What is overfitting?', 'A decision tree identifies products almost perfectly on the training photos, but it misses many products in a new batch of photos.'),
    ('overfitting', 'Name one way to reduce overfitting and explain why it may help.', 'A homework-grading model performs much better on the examples it learned from than on work from the next class. You can change one thing before testing again.'),
    ('classification-metrics', 'What is the difference between precision and recall?', 'A spam filter flags 100 messages. Of those, 80 are spam. The mailbox contains 120 spam messages in total.'),
    ('classification-metrics', 'Which metric helps you understand how many defective products slip through?', 'A quality team spots that defective items are reaching customers even though the inspection model has a high overall accuracy.'),
    ('rest-apis', 'What is an API endpoint? Give an example.', 'You join a team building a course website. The frontend needs to load one lesson when a student opens its page.'),
    ('rest-apis', 'What does it mean for an HTTP method to be idempotent?', 'A student clicks Remove bookmark on a slow connection. The browser ends up sending the same DELETE request twice.'),
    ('http-status-codes', 'How do 401 and 403 differ?', 'Two people try to open an admin page. One is signed out. The other is signed in as a regular student.'),
    ('http-status-codes', 'What would you return after successfully deleting a bookmark with no response body?', 'A student removes a bookmark. The frontend only needs a success signal before removing the item from the screen.'),
    ('semantic-html', 'Why use native buttons instead of clickable div elements?', 'A tester can reach the checkout page using their keyboard, but pressing Space on the “Place order” control does nothing. It was built as a clickable div.'),
    ('semantic-html', 'How would you mark up the navigation and main content of a lesson page?', 'You are building a lesson page with links to other topics and several sections of reading material. A screen reader user should be able to jump to either region.'),
    ('css-flexbox', 'What is the difference between justify-content and align-items?', 'A navigation bar has a logo on the left and links on the right. The team also wants the logo and links centered vertically.'),
    ('css-flexbox', 'How can a row of flex cards break onto another line on small screens?', 'Four course cards fit across on a laptop, but the last two cards overflow the screen on smaller devices.'),
    ('stacks-and-queues', 'How would you implement a basic undo feature?', 'A note-taking app lets users undo typing, highlighting, and deleting. It should reverse the latest change first.'),
    ('stacks-and-queues', 'When would you choose a queue?', 'A campus printer receives jobs from several students. Each job should print in the order it reaches the printer.'),
    ('big-o', 'Why do we omit constant factors in Big O?', 'One function inspects every product once. Another inspects every product once but takes three simple steps per item.'),
    ('big-o', 'What is the complexity of two full passes over the same list, one after the other?', 'Your app scans an order list once to count paid orders and then scans the same list again to count refunds.'),
    ('recursion', 'What are the two key parts of a recursive function?', 'A file browser needs to count the files inside a folder. A folder may also contain smaller folders that need the same check.'),
    ('recursion', 'When does recursion fit a problem naturally?', 'You are building a menu where each item may contain a smaller submenu. Each submenu can contain more items.'),
    ('binary-search', 'Walk me through binary search in a sorted array.', 'An office has a sorted list of employee IDs. Given a single ID, you need to find its position or report that it is missing.'),
    ('binary-search', 'Why does binary search grow logarithmically?', 'A sorted product catalogue grows from 1,000 items to 2,000 items overnight. A teammate wants to know how that affects search.')
) AS examples(slug, prompt, scenario)
WHERE question."topicId" = topic."id"
  AND topic."slug" = examples.slug
  AND question."prompt" = examples.prompt;
