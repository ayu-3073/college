class Even implements Runnable
{
    public void run()
    {
        System.out.println("Even Thread");

        for(int i = 2; i <= 20; i += 2)
        {
            System.out.println(i);
        }
    }
}

class Odd implements Runnable
{
    public void run()
    {
        System.out.println("Odd Thread");

        for(int i = 1; i <= 20; i += 2)
        {
            System.out.println(i);
        }
    }
}

public class problem7
{
    public static void main(String[] args)
    {
        Even e = new Even();
        Odd o = new Odd();

        Thread t1 = new Thread(e);
        Thread t2 = new Thread(o);

        t1.start();
        t2.start();
    }
}