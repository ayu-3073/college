class Thread1 extends Thread
{
    public void run()
    {
        System.out.println("Thread: " + getName());

        for(int i = 1; i <= 10; i++)
        {
            System.out.println(i);
        }
    }
}

class Thread2 extends Thread
{
    public void run()
    {
        System.out.println("Thread: " + getName());

        for(int i = 10; i >= 1; i--)
        {
            System.out.println(i);
        }
    }
}

public class problem6
{
    public static void main(String[] args)
    {
        Thread1 t1 = new Thread1();
        Thread2 t2 = new Thread2();

        t1.setName("Ascending Thread");
        t2.setName("Descending Thread");

        t1.start();
        t2.start();
    }
}