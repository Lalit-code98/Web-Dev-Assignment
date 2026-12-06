# Practical 4

Name: Lalit Choudhary
Course: B.Tech CSE
Topic: Box Model, Typography and Backgrounds

## Viva Questions

### 1. What is the difference between margin and padding?

Margin is the space outside the border of an element.
Padding is the space between the content and its border.

### 2. What does background-size: cover do?

It adjusts the background image to cover the entire
container without changing its original aspect ratio.
Some parts of the image may get cropped.

### 3. Why is border-box easier to work with than content-box?

In border-box, the specified width and height include
the content, padding and border. This makes it easier
to control the total size of an element.

## Margin Collapsing

Both paragraphs have a top and bottom margin of 30px.
The expected gap between them is 30px instead of 60px
because adjacent vertical margins collapse.

Actual gap measured in DevTools: 30px

# Box Model Observation
-Padding:24px
-border:2px
-Bottom margin: 20px