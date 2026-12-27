const HELLO_VAL = 42

export const helloVal = () => HELLO_VAL

// oxlint-disable-next-line typescript/no-unsafe-call, typescript/no-unsafe-member-access -- Standalone JS fixture outside tsconfig.
process.stdout.write('hello\n')
