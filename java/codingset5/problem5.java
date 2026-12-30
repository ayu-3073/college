class Pair<K, V>
{
    K key;
    V value;

    Pair(K key, V value)
    {
        this.key = key;
        this.value = value;
    }

    K getKey()
    {
        return key;
    }

    V getValue()
    {
        return value;
    }
}

public class problem5
{
    public static void main(String[] args)
    {
        Pair<Integer, String> student = new Pair<>(101, "Rahul");

        Pair<Integer, Double> employee = new Pair<>(1, 50000.0);

        System.out.println("Student Roll Number: " + student.getKey());
        System.out.println("Student Name: " + student.getValue());

        System.out.println("Employee ID: " + employee.getKey());
        System.out.println("Employee Salary: " + employee.getValue());
    }
}