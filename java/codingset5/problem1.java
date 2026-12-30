class Calculator<T extends Number>
{
    T a, b;

    Calculator(T a, T b)
    {
        this.a = a;
        this.b = b;
    }

    void calculate()
    {
        double x = a.doubleValue();
        double y = b.doubleValue();

        System.out.println("Addition: " + (x + y));
        System.out.println("Subtraction: " + (x - y));
        System.out.println("Multiplication: " + (x * y));

        if (y != 0)
            System.out.println("Division: " + (x / y));
        else
            System.out.println("Division by zero is not possible");
    }
}

public class problem1
{
    public static void main(String[] args)
    {
        Calculator<Integer> c1 = new Calculator<>(10, 5);
        c1.calculate();

        Calculator<Double> c2 = new Calculator<>(10.5, 2.5);
        c2.calculate();
    }
}