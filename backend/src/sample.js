exports.code=`int max(int[] a) {
    int best = 0;
    for (int x : a) best = Math.max(best, x);
    return best;
}`
exports.answer=`### Incorrect initial value
For **[-8, -3]** the method returns 0, even though the largest element is -3. Initialize from the first item after validating the array.

### Corrected Java
\`\`\`java
int max(int[] a) {
    if (a == null || a.length == 0)
        throw new IllegalArgumentException();
    int best = a[0];
    for (int i = 1; i < a.length; i++)
        best = Math.max(best, a[i]);
    return best;
}
\`\`\`
### Complexity
O(n) time and O(1) extra space. A single pass is optimal for an unsorted array.

### Try these cases
- [-8, -3] should return -3.
- An empty array should throw IllegalArgumentException.`
