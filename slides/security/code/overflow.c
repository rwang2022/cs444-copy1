#include <stdio.h>
#include <string.h>

//.1.
enum {
  NAME_SIZE = 40,
  SENSITIVE_SIZE = 16,
};

struct {
  /* buffer to be overflowed */
  char name[NAME_SIZE];

  /* sensitive data */
  char sensitive[SENSITIVE_SIZE];
} data;

int //.2.
main() {
  strcpy(data.sensitive, "sensitive");
  printf("Enter your name: "); fflush(stdout);
  scanf("%s", data.name);
  printf("sensitive = %s\n", data.sensitive);
  return 0;
}
